// Author: 李斌. Platform display and clipboard contract; no provider calls.
import test from 'node:test'
import assert from 'node:assert/strict'
import { resultPresentation05F } from '../src/candidates/c05f/studio/resultPresentation05f.ts'

const payload = { title:'标题  原文', paragraphs:['第一段\n行内换行  保留','第二段'], tags:['#一','#二'] }
for (const platform of ['B站','B 站','bilibili','微博','知乎','小红书','抖音','微信公众号','微信朋友圈','淘宝','视频号']) {
  test(`${platform} 展示与复制严格遵循平台规则，交付原文不变`, () => {
    const input = { platform, ...structuredClone(payload) }, original = structuredClone(input)
    const result = resultPresentation05F(input), body = payload.paragraphs.join('\n\n')
    if (['B站','B 站','bilibili'].includes(platform)) {
      assert.equal(result.title,undefined); assert.deepEqual(result.tags,[])
      assert.equal(result.body,payload.title+'\n\n'+body); assert.equal(result.fullText,result.body)
    } else if (['微博','知乎'].includes(platform)) {
      assert.equal(result.title,undefined); assert.equal(result.body,body)
      assert.deepEqual(result.tags,payload.tags); assert.equal(result.fullText,body+'\n\n#一 #二')
      assert.ok(!result.fullText.includes(payload.title))
    } else {
      assert.equal(result.title,payload.title); assert.equal(result.body,body)
      assert.equal(result.fullText,payload.title+'\n\n'+body+'\n\n#一 #二')
    }
    assert.deepEqual(input,original)
  })
}
test('缺少标签和空标题不生成 undefined 或额外空节；正文原文不裁切', () => {
  assert.deepEqual(resultPresentation05F({platform:'B站',title:'',paragraphs:['  正文\n']}),{title:undefined,body:'  正文\n',tags:[],fullText:'  正文\n'})
  assert.equal(resultPresentation05F({platform:'知乎',title:'隐藏',paragraphs:['正文']}).fullText,'正文')
  assert.equal(resultPresentation05F({platform:'其他渠道',title:'',paragraphs:['正文'],tags:[]}).fullText,'正文')
})
