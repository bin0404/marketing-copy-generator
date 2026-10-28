import type { ExportPiece05F, LibImage05F } from './library05f'
import { exportText05 } from './library05f'
import { safeExportName05 } from './export05f'

const MAX_TOTAL=32*1024*1024, MAX_TEXT=1024*1024
export async function prepareZip05(piece:ExportPiece05F, read:(im:LibImage05F,index:number,signal:AbortSignal)=>Promise<{blob:Blob;ext:'png'|'jpg'}>, signal:AbortSignal) {
 const aborted=()=>{if(signal.aborted)throw Error('cancelled')}
 const run=async()=>{
  aborted();if(piece.images.length>9)throw Error('too_many_images')
  const txt=new TextEncoder().encode('\ufeff'+exportText05(piece));if(txt.length>MAX_TEXT)throw Error('text_limit')
  const paths=new Set<string>(), files:{path:string;bytes:Uint8Array;format:string}[]=[];let total=0
  const add=async(path:string,bytes:Uint8Array,format:string)=>{
   aborted();const key=path.normalize('NFC').toLowerCase()
   if(!path || /[\\/\u0000-\u001f]/.test(path) || path==='.' || path==='..' || paths.has(key) || key==='manifest.json')throw Error('unsafe_name')
   paths.add(key);total+=bytes.length;if(total>MAX_TOTAL)throw Error('total_limit');files.push({path,bytes,format})
  }
  await add(safeExportName05(piece.title,piece.label,piece.workId,piece.versionId,'','txt'),txt,'txt')
  for(let i=0;i<piece.images.length;i++) {
   aborted();const image=await read(piece.images[i],i,signal);aborted();if(image.blob.size>10*1024*1024)throw Error('image_limit')
   await add(safeExportName05(piece.title,piece.label,piece.workId,piece.versionId,`__${String(i+1).padStart(2,'0')}`,image.ext),new Uint8Array(await image.blob.arrayBuffer()),image.ext==='jpg'?'jpeg':'png')
  }
  const records=[]
  for(const file of files){aborted();const hash=await crypto.subtle.digest('SHA-256',file.bytes as BufferSource);records.push({path:file.path,format:file.format,size:file.bytes.length,sha256:Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')})}
  const manifest=new TextEncoder().encode(JSON.stringify({schema:1,workId:piece.workId,versionId:piece.versionId,version:piece.label,files:records},null,2))
  if(total+manifest.length>MAX_TOTAL)throw Error('total_limit');files.push({path:'manifest.json',bytes:manifest,format:'json'});aborted()
  return await new Promise<Blob>((resolve,reject)=>{
   const worker=new Worker(new URL('./zipWorker05f.ts',import.meta.url),{type:'module'});let settled=false
   const finish=(error?:Error,bytes?:Uint8Array)=>{if(settled)return;settled=true;signal.removeEventListener('abort',cancel);worker.terminate();if(error)reject(error);else resolve(new Blob([bytes as BlobPart],{type:'application/zip'}))}
   const cancel=()=>finish(Error('cancelled'));signal.addEventListener('abort',cancel,{once:true});if(signal.aborted){cancel();return}
   worker.onmessage=(e:MessageEvent<{zip?:Uint8Array;error?:string}>)=>e.data.zip?finish(undefined,e.data.zip):finish(Error('zip'))
   worker.onerror=()=>finish(Error('zip'));worker.postMessage({files:files.map(({path,bytes})=>({path,bytes}))},files.map(f=>f.bytes.buffer))
  })
 }
 return await new Promise<Blob>((resolve,reject)=>{
  const stop=()=>reject(Error('cancelled'));signal.addEventListener('abort',stop,{once:true});if(signal.aborted){stop();return}
  run().then(resolve,reject).finally(()=>signal.removeEventListener('abort',stop))
 })
}
