import test from 'node:test'
import assert from 'node:assert/strict'
import { charCount, parseTags, composeCopy, demoBody, demoTitle, isValidLenInput } from '../src/lib/format.ts'

test('counts visible Unicode characters, ignoring layout whitespace', () => {
  assert.equal(charCount('你好 😀\n世界'), 5)
  assert.equal(charCount('秋日\n\n限定'), 4)
})

test('tags support user input, empty input, de-duplication and punctuation', () => {
  assert.equal(parseTags(''), '')
  assert.equal(parseTags(' #品牌 ，#新品  品牌 、#优惠;#新品 '), '#品牌 #新品 #优惠')
})

test('full copy has exactly the required separators and optional tags', () => {
  assert.equal(composeCopy('标题', '正文', ''), '标题\n\n正文')
  assert.equal(composeCopy('标题', '正文', '#品牌 新品'), '标题\n\n正文\n\n#品牌 #新品')
})

test('demo body stays in every legal boundary, including 10-to-10', () => {
  const cases = [[10,10],[10,30],[30,50],[50,100],[120,200],[300,300],[10,300]]
  for (const [min,max] of cases) {
    const body = demoBody('课程活动宣传', ['报名','职业转型'],min,max,1)
    assert.ok(charCount(body) >= min && charCount(body) <= max, `${min}..${max} got ${charCount(body)}`)
    assert.ok(body.endsWith('。'))
  }
})

test('different topics affect demonstration output; demo never invents prices or dates', () => {
  const a = demoBody('咖啡馆开业', ['特色咖啡'],80,120,1)
  const b = demoBody('学习沙龙', ['职场成长'],80,120,1)
  assert.ok(a.includes('咖啡馆'))
  assert.ok(b.includes('学习沙龙'))
  assert.notEqual(a,b)
  assert.ok(!a.includes('半价'))
  assert.ok(!b.includes('11 月 30 日'))
  assert.ok(demoTitle('课程培训').includes('课程培训'))
})

test('invalid ranges fail fast', () => {
  for (const [lo,hi] of [[9,20],[10,301],[40,39],[10.5,30]]) {
    assert.throws(() => demoBody('测试',[],lo,hi))
  }
})


test('length inputs reject exponent, hex, decimals, signs and out-of-range text', () => {
  for (const valid of ['10','300',' 100 ']) assert.equal(isValidLenInput(valid), true)
  for (const invalid of ['1e2','0x10','12.5','+20','-20','9','301','', 'Infinity']) {
    assert.equal(isValidLenInput(invalid), false, `accepted ${invalid}`)
  }
})
