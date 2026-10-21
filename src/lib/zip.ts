/** Portable, uncompressed ZIP creation for already compressed PNGs, no packages. */
export type ZipEntry = { name: string; data: Uint8Array }

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (const b of bytes) {
    crc ^= b
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  return (crc ^ 0xffffffff) >>> 0
}

export function createZip(entries: ZipEntry[]): Uint8Array {
  if (entries.length > 65535) throw new Error("文件数量超过 ZIP 限制")
  const enc = new TextEncoder()
  const locals: Uint8Array[] = []
  const centrals: Uint8Array[] = []
  let offset = 0
  for (const { name, data } of entries) {
    // Limit all user-facing filenames to simple ASCII to avoid path traversal.
    if (!/^[A-Za-z0-9_.-]+$/u.test(name) || name === "." || name === "..") throw new Error("无效文件名")
    const filename = enc.encode(name)
    const size = data.byteLength
    const crc = crc32(data)
    if (size > 0xffffffff) throw new Error("文件过大")
    const local = new Uint8Array(30 + filename.length)
    const l = new DataView(local.buffer)
    l.setUint32(0, 0x04034b50, true)
    l.setUint16(4, 20, true)
    l.setUint16(6, 0x0800, true)
    // Earliest valid DOS date (1980-01-01); 0 is an invalid ZIP date.
    l.setUint16(10, 0x0000, true) // time 00:00:00
    l.setUint16(12, 0x0021, true) // 1980-01-01
    l.setUint32(14, crc, true)
    l.setUint32(18, size, true)
    l.setUint32(22, size, true)
    l.setUint16(26, filename.length, true)
    local.set(filename, 30)
    locals.push(local, data)
    const central = new Uint8Array(46 + filename.length)
    const c = new DataView(central.buffer)
    c.setUint32(0, 0x02014b50, true)
    c.setUint16(4, 20, true)
    c.setUint16(6, 20, true)
    c.setUint16(8, 0x0800, true)
    c.setUint16(12, 0x0000, true)
    c.setUint16(14, 0x0021, true)
    c.setUint32(16, crc, true)
    c.setUint32(20, size, true)
    c.setUint32(24, size, true)
    c.setUint16(28, filename.length, true)
    c.setUint32(42, offset, true)
    central.set(filename, 46)
    centrals.push(central)
    offset += local.length + size
  }
  const directoryLength = centrals.reduce((n, p) => n + p.length, 0)
  const footer = new Uint8Array(22)
  const f = new DataView(footer.buffer)
  f.setUint32(0, 0x06054b50, true)
  f.setUint16(8, entries.length, true)
  f.setUint16(10, entries.length, true)
  f.setUint32(12, directoryLength, true)
  f.setUint32(16, offset, true)
  const result = new Uint8Array(offset + directoryLength + footer.length)
  let p = 0
  for (const part of [...locals, ...centrals, footer]) { result.set(part, p); p += part.length }
  return result
}
