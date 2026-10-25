// Author: 李斌. No transport, real messages, HTTP route, DB identity upgrade or UI.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ContactVerificationMock,type ContactChallenge} from './fixtures/contact-verification.mock.ts'
const input:ContactChallenge={owner:'mock-owner',contact:'mock@local.test',channel:'email',purpose:'register'}
function fixture(){let now=0,code='';const service=new ContactVerificationMock({mockOnly:true,send:(_input,value)=>{code=value}},()=>now);return {service,code:()=>code,advance:(ms:number)=>{now+=ms}}}
test('C02 纯 Mock 邮箱/短信可替换接口，不对账户授信；一次成功后拒绝重放',()=>{
 for(const channel of ['email','sms'] as const){const f=fixture(),i={...input,channel},x=f.service.issue(i);assert.deepEqual(f.service.verify(x.id,i,f.code()),{mockOnly:true,accepted:true});assert.equal(f.service.verify(x.id,i,f.code()).accepted,false)}
})
test('C02 纯 Mock 绑定身份/联系方式/用途；五次错误后失效；过期拒绝',()=>{
 const f=fixture(),x=f.service.issue(input)
 for(const i of [{...input,owner:'other'},{...input,contact:'other@local.test'},{...input,purpose:'recover' as const}])assert.equal(f.service.verify(x.id,i,f.code()).accepted,false)
 for(let i=0;i<5;i++)assert.equal(f.service.verify(x.id,input,'invalid').accepted,false)
 assert.equal(f.service.verify(x.id,input,f.code()).accepted,false)
 f.advance(60000);const y=f.service.issue(input);f.advance(300000);assert.equal(f.service.verify(y.id,input,f.code()).accepted,false)
})
test('C02 纯 Mock 重发冷却及旧验证码失效，不包含真实供应商调用',()=>{
 const f=fixture(),x=f.service.issue(input),old=f.code();assert.throws(()=>f.service.issue(input),/MOCK_RESEND_LIMIT/);f.advance(60000);const y=f.service.issue(input)
 assert.equal(f.service.verify(x.id,input,old).accepted,false);assert.equal(f.service.verify(y.id,input,f.code()).accepted,true)
})
