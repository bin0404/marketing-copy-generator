// Author: 李斌. Original bytes are retained without resize, crop or stretching.
import { request } from 'node:https'
import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, lstatSync, unlinkSync, linkSync, openSync, closeSync, fsyncSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { crc32 } from 'node:zlib'
import { resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { ensure, hash, object } from './policy.ts'
import type { Store } from './database.ts'
import type { Assets } from './engine.ts'
const MAX = 10 * 1024 * 1024
const validated=new Map<string,{mime:string;width:number;height:number}>()
export function inspectImage(bytes: Buffer) {
  ensure(bytes.length>24&&bytes.length<=MAX,400,'IMAGE_BYTES','图片必须小于 10MB')
  const digest=hash(bytes),cached=validated.get(digest);if(cached)return {...cached}
  const png=bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
  if(png) {
    let pos=8,header=false,data=false,ended=false,afterData=false
    while(pos<bytes.length) {
      ensure(pos+12<=bytes.length,400,'IMAGE_FORMAT','PNG 文件不完整')
      const size=bytes.readUInt32BE(pos),end=pos+12+size,type=bytes.toString('ascii',pos+4,pos+8)
      ensure(end<=bytes.length&&crc32(bytes.subarray(pos+4,end-4))===bytes.readUInt32BE(end-4),400,'IMAGE_FORMAT','PNG 结构或 CRC 校验失败')
      ensure(header||type==='IHDR',400,'IMAGE_FORMAT','PNG 缺少头部')
      if(type==='IHDR'){ensure(!header&&size===13&&pos===8,400,'IMAGE_FORMAT','PNG 头部无效');header=true}
      if(type==='IDAT'){ensure(!afterData,400,'IMAGE_FORMAT','PNG 数据不连续');data=true}else if(data)afterData=true
      ensure(!['acTL','fcTL','fdAT'].includes(type),400,'IMAGE_FORMAT','不接受动画图片')
      if(type==='IEND'){ensure(size===0&&data&&end===bytes.length,400,'IMAGE_FORMAT','PNG 尾部无效');ended=true}
      pos=end
    }
    ensure(ended,400,'IMAGE_FORMAT','PNG 文件不完整')
  } else ensure(bytes[0]===255&&bytes[1]===216&&bytes.at(-2)===255&&bytes.at(-1)===217,400,'IMAGE_FORMAT','仅接受完整 PNG/JPEG')
  // Hard wall-clock and JS heap bounds; native decoder additionally caps pixels/pages/concurrency.
  const result=spawnSync(process.execPath,['--max-old-space-size=192',fileURLToPath(new URL('./image-decode.mjs',import.meta.url))],{input:bytes,timeout:5000,killSignal:'SIGKILL',maxBuffer:4096,env:{PATH:process.env.PATH,HOME:process.env.HOME,VIPS_CONCURRENCY:'1'}})
  ensure(!result.error&&result.status===0,400,'IMAGE_DECODE','图片损坏、无法完整解码或超过资源上限')
  const info=JSON.parse(result.stdout.toString()) as {mime:string;width:number;height:number}
  ensure(info.mime===(png?'image/png':'image/jpeg'),400,'IMAGE_FORMAT','图片内容类型不匹配')
  if(validated.size>=32)validated.delete(validated.keys().next().value!)
  validated.set(digest,info);return {...info}
}
// Reject IPv6 entirely for downloads until a reviewed public-address parser is supplied.
export function publicIPv4(address: string) {
  if (isIP(address) !== 4) return false
  const [a,b] = address.split('.').map(Number)
  return !(a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && [0,168].includes(b)) || (a === 100 && b >= 64 && b <= 127) || (a === 198 && [18,19,51].includes(b)) || (a === 203 && b === 0))
}
export async function safeDownload(raw: string, allowed: string[], resolver = lookup, requester:typeof request = request): Promise<Buffer> {
  const url = new URL(raw)
  ensure(url.protocol === 'https:' && !url.username && !url.password && (!url.port || url.port === '443') && allowed.includes(url.hostname) && !isIP(url.hostname), 502, 'ASSET_HOST', '图片来源不在受控白名单')
  const addresses = await resolver(url.hostname, { all: true, family: 4 })
  ensure(addresses.length && addresses.every(x => publicIPv4(x.address)), 502, 'ASSET_ADDRESS', '图片来源网络地址不安全')
  const address = addresses[0].address
  return new Promise((resolveBytes, reject) => {
    const req = requester(url, { method: 'GET', lookup: (_host, _options, callback) => callback(null, address, 4) }, res => {
      if (res.statusCode !== 200 || !/^image\/(png|jpeg)(?:;|$)/i.test(String(res.headers['content-type'] ?? ''))) { res.destroy(); reject(new Error('ASSET_RESPONSE')); return }
      const chunks: Buffer[] = []; let size = 0
      res.on('data', (b: Buffer) => { size += b.length; if (size > MAX) { req.destroy(new Error('ASSET_SIZE')); return }; chunks.push(b) })
      res.on('end', () => {try{const bytes=Buffer.concat(chunks),info=inspectImage(bytes);ensure(info.mime===String(res.headers['content-type']).split(';')[0].trim().toLowerCase(),502,'ASSET_MIME','图片类型与响应不符');resolveBytes(bytes)}catch(error){reject(error)}}); res.on('error', reject)
    })
    const timer = setTimeout(() => req.destroy(new Error('ASSET_TIMEOUT')), 30000)
    req.on('close', () => clearTimeout(timer)); req.on('error', reject); req.end()
  })
}
export type StorageLimits = { ownerBytes:number; globalBytes:number }
const defaults:StorageLimits={ownerBytes:500*1024*1024,globalBytes:5*1024*1024*1024}
type Asset = { id: string; owner: string; mime: string; path: string; digest: string }
export class AssetStore implements Assets {
  readonly limits:StorageLimits
  readonly store: Store; readonly directory: string; readonly download: (url: string) => Promise<Buffer>
  constructor(store: Store, directory: string, download: (url: string) => Promise<Buffer> = url => safeDownload(url, ['upload.apimart.ai', 'cdn.apimart.ai']),limits:StorageLimits=defaults) {
    ensure(Object.values(limits).length===2&&[limits.ownerBytes,limits.globalBytes].every(n=>Number.isSafeInteger(n)&&n>=0),500,'ASSET_CONFIG','存储上限必须是非负安全整数')
    this.store=store;this.directory=resolve(directory);this.download=download;this.limits={...limits};mkdirSync(this.directory,{recursive:true,mode:0o700})
    this.store.transaction(()=>this.recoverFiles())
  }
  private recoverFiles() {
    const root=this.store.get<{value:string}>("SELECT value FROM settings WHERE key='asset-root'")
    ensure(!root||root.value===this.directory,500,'ASSET_ROOT','同一数据库必须使用同一资产目录')
    this.store.run("INSERT OR IGNORE INTO settings VALUES('asset-root',?)",this.directory)
    // Called under the same DB write lock as every save. No in-progress writer can own a temp here.
    for(const name of readdirSync(this.directory))if(/^[a-f0-9]{64}$/.test(name)||/^\.tmp-[\w-]+$/.test(name)) {
      const path=resolve(this.directory,name)
      if(!this.store.get('SELECT id FROM assets WHERE path=?',path))unlinkSync(path)
    }
  }
  get(owner: string, id: string) { const a = this.store.get<Asset>('SELECT * FROM assets WHERE owner=? AND id=?', owner,id); ensure(a,404,'NOT_FOUND','图片不存在'); return a }
  read(owner: string, id: string) { const a = this.get(owner,id); const bytes = readFileSync(a.path); ensure(hash(bytes) === a.digest,500,'ASSET_CORRUPT','图片文件校验失败'); return { ...a, bytes } }
  references(owner: string, ids: string[]) { return ids.map(id => { const a = this.read(owner,id); inspectImage(a.bytes); return `data:${a.mime};base64,${a.bytes.toString('base64')}` }) }
  save(owner: string, bytes: Buffer, job: string | null = null, slot: string | null = null) {
    const info=inspectImage(bytes),digest=hash(bytes),path=resolve(this.directory,digest)
    let created=false,temp:string|undefined
    try {return this.store.transaction(()=>{
      this.recoverFiles()
      if(slot) {
        const old=this.store.get<Asset & {job:string;bytes:number}>('SELECT * FROM assets WHERE slot=?',slot)
        if(old){ensure(old.owner===owner&&old.job===job&&old.digest===digest,409,'ASSET_SLOT','图片位置已用于其他内容');this.read(owner,old.id);return {assetId:old.id,url:`/api/05f/assets/${old.id}`,...info}}
      }
      const rows=this.store.all<{owner:string;bytes:number}>('SELECT owner,bytes FROM assets')
      let total=0n,own=0n
      for(const r of rows){ensure(Number.isSafeInteger(r.bytes)&&r.bytes>=0,500,'ASSET_LEDGER','图片空间记录需要核对');total+=BigInt(r.bytes);if(r.owner===owner)own+=BigInt(r.bytes)}
      ensure(own+BigInt(bytes.length)<=BigInt(this.limits.ownerBytes)&&total+BigInt(bytes.length)<=BigInt(this.limits.globalBytes),413,'ASSET_STORAGE','图片空间已达上限')
      let physical=0n
      for(const n of readdirSync(this.directory)){const st=lstatSync(resolve(this.directory,n));ensure(st.isFile()&&!st.isSymbolicLink(),500,'ASSET_DIRECTORY','图片目录含非受控内容');physical+=BigInt(st.size)}
      ensure(physical+BigInt(existsSync(path)?0:bytes.length)<=BigInt(this.limits.globalBytes),413,'ASSET_STORAGE','图片磁盘空间已达上限')
      if(existsSync(path)){ensure(lstatSync(path).isFile()&&!lstatSync(path).isSymbolicLink()&&hash(readFileSync(path))===digest,500,'ASSET_CORRUPT','图片文件校验失败')}
      else {
        temp=resolve(this.directory,`.tmp-${randomUUID()}`);writeFileSync(temp,bytes,{mode:0o600,flag:'wx'})
        const fd=openSync(temp,'r');try{fsyncSync(fd)}finally{closeSync(fd)}
        linkSync(temp,path);created=true;unlinkSync(temp);temp=undefined
        const folder=openSync(this.directory,'r');try{fsyncSync(folder)}finally{closeSync(folder)}
      }
      const id=randomUUID()
      this.store.run('INSERT INTO assets VALUES(?,?,?,?,?,?,?,?,?)',id,owner,job,slot,info.mime,bytes.length,digest,path,this.store.clock())
      return {assetId:id,url:`/api/05f/assets/${id}`,...info}
    })}catch(error){this.store.transaction(()=>{if(temp&&existsSync(temp))unlinkSync(temp);if(created&&!this.store.get('SELECT id FROM assets WHERE path=?',path)&&existsSync(path))unlinkSync(path)});throw error}
  }
  async retain(owner: string, job: string, slot: string, output: unknown) {
    const existing = this.store.get<Asset>('SELECT * FROM assets WHERE slot=? AND owner=?',slot,owner)
    if (existing) {const row=this.store.get<{job:string}>('SELECT job FROM assets WHERE id=?',existing.id);ensure(row?.job===job,409,'ASSET_SLOT','图片位置已用于其他任务');this.read(owner,existing.id);return { assetId: existing.id, url: `/api/05f/assets/${existing.id}` }}
    ensure(object(output) && typeof output.url === 'string',502,'IMAGE_RESULT','图片结果不合法')
    return this.save(owner, await this.download(output.url), job, slot)
  }
}
