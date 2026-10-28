import { accountRevision05F } from '../../shared/service05f'

const enc = new TextEncoder()
export function safeExportName05(title:string, label:string, workId:string, versionId:string, suffix='', ext='txt') {
  const clean=(x:string)=>x.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069\\/:*?"<>|]/g,'_').replace(/[. ]+$/g,'').trim() || '作品'
  const hash=(s:string)=>{let h=2166136261;for(const c of enc.encode(s)) h=Math.imul(h^c,16777619)>>>0;return h.toString(16).padStart(8,'0')}
  const Segmenter = (Intl as unknown as {Segmenter: new (locale:string,options:{granularity:'grapheme'}) => {segment(input:string):Iterable<{segment:string}>}}).Segmenter; const segmenter = new Segmenter('zh',{granularity:'grapheme'}); let safeLabel=''
  for(const {segment} of segmenter.segment(clean(label))) { if(enc.encode(safeLabel+segment).length>32)break; safeLabel+=segment }
  const tail=`__${safeLabel || '版本'}__${hash(workId)}${hash(versionId)}${suffix}.${ext}`
  const raw=clean(title); let head=''
  for(const {segment} of segmenter.segment(raw)){if(enc.encode(head+segment+tail).length>120)break;head+=segment}
  head=clean(head).replace(/[. ]+$/g,'');if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(head))head='_'+head
  return `${head}${tail}`
}
export function imageSize05(bytes:Uint8Array, type:'png'|'jpg') {
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 if(type==='png'){if(bytes.length<33||dv.getUint32(8)!==13||String.fromCharCode(...bytes.slice(12,16))!=='IHDR')throw Error('corrupt');return {width:dv.getUint32(16),height:dv.getUint32(20)}}
 let i=2;while(i<bytes.length){if(bytes[i++]!==255)throw Error('corrupt');while(bytes[i]===255)i++;const marker=bytes[i++];if(marker===0xd9||marker===0xda)break;if(marker===0xd8||marker===0x01||(marker>=0xd0&&marker<=0xd7))continue;if(i+2>bytes.length)throw Error('corrupt');const n=dv.getUint16(i);if(n<2||i+n>bytes.length)throw Error('corrupt');if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)){if(n<8)throw Error('corrupt');return {height:dv.getUint16(i+3),width:dv.getUint16(i+5)}}i+=n}throw Error('corrupt')
}
export type ImageError05 = 'expired'|'unauthorized'|'missing'|'unsupported'|'corrupt'|'failed'|'account'
export async function checkedAsset05(url:string, revision:number, outerSignal?:AbortSignal):Promise<{blob:Blob;ext:'png'|'jpg';width:number;height:number}> {
 const signal=outerSignal ? AbortSignal.any([outerSignal,AbortSignal.timeout(10000)]) : AbortSignal.timeout(10000);const response=await fetch(url,{credentials:'same-origin',redirect:'error',signal});
 if(revision!==accountRevision05F())throw Error('account');
 if(!response.ok)throw Error(response.status===401||response.status===403?'unauthorized':response.status===404||response.status===410?'missing':'failed');
 const type=(response.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();const length=Number(response.headers.get('content-length'));if(length>10*1024*1024)throw Error('unsupported');
 const blob=await response.blob();if(blob.size>10*1024*1024)throw Error('unsupported');const h=new Uint8Array(await blob.slice(0,16).arrayBuffer());const png=[137,80,78,71,13,10,26,10].every((n,i)=>h[i]===n);const jpg=h[0]===255&&h[1]===216&&h[2]===255;const ext=png?'png':jpg?'jpg':null;
 if(!ext)throw Error('unsupported');if(type!==(png?'image/png':'image/jpeg'))throw Error('corrupt');
 const raw = new Uint8Array(await blob.arrayBuffer()); const declared = imageSize05(raw, ext); if(!declared.width||!declared.height||declared.width*declared.height>36000000)throw Error('unsupported');
 let bitmap:ImageBitmap;try{bitmap=await createImageBitmap(blob)}catch{throw Error('corrupt')}
 const width=bitmap.width,height=bitmap.height;bitmap.close();if(!((width===declared.width&&height===declared.height)||(width===declared.height&&height===declared.width)))throw Error('corrupt');if(!width||!height||width*height>36000000)throw Error('unsupported');if(revision!==accountRevision05F())throw Error('account');return {blob,ext,width,height}
}
