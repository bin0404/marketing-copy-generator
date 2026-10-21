import test from 'node:test'
import assert from 'node:assert/strict'
import { createZip } from '../src/lib/zip.ts'

test('ZIP contains expected local headers, directory and end record', () => {
  const bytes = createZip([
    { name:'image-01.png',data:new Uint8Array([0x89,0x50,0x4e,0x47]) },
    { name:'image-02.png',data:new Uint8Array([1,2,3,4,5]) },
  ])
  const b = new DataView(bytes.buffer)
  assert.equal(b.getUint32(0,true), 0x04034b50)
  assert.equal(b.getUint32(bytes.length-22,true), 0x06054b50)
  assert.equal(b.getUint16(bytes.length-14,true), 2)
})

test('ZIP blocks unsafe filenames and returns a valid zero-entry archive', () => {
  assert.throws(() => createZip([{name:'../secret',data:new Uint8Array()}]))
  assert.throws(() => createZip([{name:'a/b.png',data:new Uint8Array()}]))
  assert.equal(createZip([]).length,22)
})


test('ZIP entries use a valid 1980-01-01 DOS date in local and central records', () => {
  const name = 'image-01.png'
  const data = new Uint8Array([1, 2, 3])
  const bytes = createZip([{name, data}])
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const centralStart = 30 + new TextEncoder().encode(name).length + data.length
  assert.equal(view.getUint16(10,true), 0) // local time
  assert.equal(view.getUint16(12,true), 0x0021) // local date
  assert.equal(view.getUint32(centralStart,true), 0x02014b50)
  assert.equal(view.getUint16(centralStart + 12,true), 0)
  assert.equal(view.getUint16(centralStart + 14,true), 0x0021)
})
