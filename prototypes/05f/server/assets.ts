// Author: 李斌. Original bytes are retained without resize, crop or stretching.
import { request } from 'node:https'
import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { ensure, hash, object } from './policy.ts'
import type { Store } from './database.ts'
import type { Assets } from './engine.ts'
const MAX = 10 * 1024 * 1024
export function inspectImage(bytes: Buffer) {
  ensure(bytes.length > 24 && bytes.length <= MAX, 400, 'IMAGE_BYTES', '图片必须小于 10MB')
  let width = 0, height = 0, mime = ''
  if (bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) && bytes.toString('ascii',12,16) === 'IHDR') {
    width = bytes.readUInt32BE(16); height = bytes.readUInt32BE(20); mime = 'image/png'
    ensure(bytes.includes(Buffer.from('IEND')), 400, 'IMAGE_FORMAT', 'PNG 文件不完整')
  } else if (bytes[0] === 255 && bytes[1] === 216 && bytes[bytes.length-2] === 255 && bytes[bytes.length-1] === 217) {
    mime = 'image/jpeg'
    for (let p = 2; p + 9 < bytes.length;) {
      ensure(bytes[p] === 255, 400, 'IMAGE_FORMAT', 'JPEG 结构不合法')
      while (bytes[p] === 255) p++
      const marker = bytes[p++]; if (marker === 218 || marker === 217) break
      if (marker === 1 || (marker >= 208 && marker <= 215)) continue
      const length = bytes.readUInt16BE(p)
      ensure(length >= 2 && p + length <= bytes.length, 400, 'IMAGE_FORMAT', 'JPEG 文件不完整')
      if ([192,193,194].includes(marker)) { height = bytes.readUInt16BE(p+3); width = bytes.readUInt16BE(p+5); break }
      p += length
    }
  }
  ensure(mime && width > 14 && height > 14 && width * height <= 36_000_000 && width/height >= 1/3 && width/height <= 3, 400, 'IMAGE_DIMENSIONS', '仅接受有效 PNG/JPEG，尺寸大于 14px、最多 3600 万像素，比例 1:3 至 3:1')
  return { mime, width, height }
}
// Reject IPv6 entirely for downloads until a reviewed public-address parser is supplied.
export function publicIPv4(address: string) {
  if (isIP(address) !== 4) return false
  const [a,b] = address.split('.').map(Number)
  return !(a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && [0,168].includes(b)) || (a === 100 && b >= 64 && b <= 127) || (a === 198 && [18,19,51].includes(b)) || (a === 203 && b === 0))
}
export async function safeDownload(raw: string, allowed: string[], resolver = lookup): Promise<Buffer> {
  const url = new URL(raw)
  ensure(url.protocol === 'https:' && !url.username && !url.password && (!url.port || url.port === '443') && allowed.includes(url.hostname) && !isIP(url.hostname), 502, 'ASSET_HOST', '图片来源不在受控白名单')
  const addresses = await resolver(url.hostname, { all: true, family: 4 })
  ensure(addresses.length && addresses.every(x => publicIPv4(x.address)), 502, 'ASSET_ADDRESS', '图片来源网络地址不安全')
  const address = addresses[0].address
  return new Promise((resolveBytes, reject) => {
    const req = request(url, { method: 'GET', lookup: (_host, _options, callback) => callback(null, address, 4) }, res => {
      if (res.statusCode !== 200 || !/^image\/(png|jpeg)(?:;|$)/i.test(String(res.headers['content-type'] ?? ''))) { res.destroy(); reject(new Error('ASSET_RESPONSE')); return }
      const chunks: Buffer[] = []; let size = 0
      res.on('data', (b: Buffer) => { size += b.length; if (size > MAX) { req.destroy(new Error('ASSET_SIZE')); return }; chunks.push(b) })
      res.on('end', () => resolveBytes(Buffer.concat(chunks))); res.on('error', reject)
    })
    const timer = setTimeout(() => req.destroy(new Error('ASSET_TIMEOUT')), 30000)
    req.on('close', () => clearTimeout(timer)); req.on('error', reject); req.end()
  })
}
type Asset = { id: string; owner: string; mime: string; path: string; digest: string }
export class AssetStore implements Assets {
  readonly store: Store; readonly directory: string; readonly download: (url: string) => Promise<Buffer>
  constructor(store: Store, directory: string, download: (url: string) => Promise<Buffer> = url => safeDownload(url, ['upload.apimart.ai', 'cdn.apimart.ai'])) { this.store=store; this.directory=directory; this.download=download; mkdirSync(directory, { recursive: true, mode: 0o700 }) }
  get(owner: string, id: string) { const a = this.store.get<Asset>('SELECT * FROM assets WHERE owner=? AND id=?', owner,id); ensure(a,404,'NOT_FOUND','图片不存在'); return a }
  read(owner: string, id: string) { const a = this.get(owner,id); const bytes = readFileSync(a.path); ensure(hash(bytes) === a.digest,500,'ASSET_CORRUPT','图片文件校验失败'); return { ...a, bytes } }
  references(owner: string, ids: string[]) { return ids.map(id => { const a = this.read(owner,id); inspectImage(a.bytes); return `data:${a.mime};base64,${a.bytes.toString('base64')}` }) }
  save(owner: string, bytes: Buffer, job: string | null = null, slot: string | null = null) {
    const info = inspectImage(bytes), id = randomUUID(), digest = hash(bytes), path = resolve(this.directory, digest)
    if (!existsSync(path)) { try { writeFileSync(path, bytes, { mode: 0o600, flag: 'wx' }) } catch(e) { if (!(e && typeof e === 'object' && 'code' in e && e.code === 'EEXIST')) throw e } }
    this.store.run('INSERT OR IGNORE INTO assets VALUES(?,?,?,?,?,?,?,?,?)',id,owner,job,slot,info.mime,bytes.length,digest,path,this.store.clock())
    const row = slot ? this.store.get<Asset>('SELECT * FROM assets WHERE slot=? AND owner=?',slot,owner)! : this.get(owner,id)
    return { assetId: row.id, url: `/api/05f/assets/${row.id}`, width: info.width, height: info.height, mime: info.mime }
  }
  async retain(owner: string, job: string, slot: string, output: unknown) {
    const existing = this.store.get<Asset>('SELECT * FROM assets WHERE slot=? AND owner=?',slot,owner)
    if (existing) return { assetId: existing.id, url: `/api/05f/assets/${existing.id}` }
    ensure(object(output) && typeof output.url === 'string',502,'IMAGE_RESULT','图片结果不合法')
    return this.save(owner, await this.download(output.url), job, slot)
  }
}
