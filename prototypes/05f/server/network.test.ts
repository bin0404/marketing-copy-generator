// Author: 李斌. Pure address/config tests, no network access.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import type {IncomingMessage} from 'node:http'
import {canonicalIP,networkBucket,networkIdentity} from './network.ts'
const request=(peer:string,headers:Record<string,string|string[]>={},raw?:string[])=>({socket:{remoteAddress:peer},headers,rawHeaders:raw??Object.entries(headers).flatMap(([k,v])=>[k,...(Array.isArray(v)?v:[v])])} as IncomingMessage)
test('C01 缺省或非可信 peer：任意 XFF/Forwarded/Real-IP 均不能改变来源',()=>{
 for(const identify of [networkIdentity(),networkIdentity({TRUSTED_PROXY:'127.0.0.2',TRUSTED_PROXY_HOPS:'1'})]) {
  for(const value of ['203.0.113.99','bad,,','::1','198.51.100.1, 127.0.0.2'])assert.equal(identify(request('::ffff:127.0.0.1',{'x-forwarded-for':value,forwarded:'for=bad','x-real-ip':'1.2.3.4'})),'127.0.0.1')
 }
})
test('C01 可信代理需要准确链长和所有中间 peer；不取任意第一段',()=>{
 const one=networkIdentity({TRUSTED_PROXY:'127.0.0.1',TRUSTED_PROXY_HOPS:'1'}),two=networkIdentity({TRUSTED_PROXY:'127.0.0.1,10.0.0.2',TRUSTED_PROXY_HOPS:'2'})
 assert.equal(one(request('127.0.0.1',{'x-forwarded-for':'203.0.113.11'})),'203.0.113.11')
 assert.equal(two(request('127.0.0.1',{'x-forwarded-for':'203.0.113.11, 10.0.0.2'})),'203.0.113.11')
 for(const value of ['203.0.113.11','203.0.113.11, 10.0.0.3','1.2.3.4,203.0.113.11,10.0.0.2'])assert.throws(()=>two(request('127.0.0.1',{'x-forwarded-for':value})))
 assert.throws(()=>one(request('127.0.0.1',{'x-forwarded-for':'1.2.3.4,203.0.113.11'})))
})
test('C01 非法配置在启动时关闭；不允许通配、网段、隐式 loopback 或缺失跳数',()=>{
 for(const env of [{TRUSTED_PROXY:''},{TRUSTED_PROXY_HOPS:'1'},{TRUSTED_PROXY:'127.0.0.1'},{TRUSTED_PROXY:'*',TRUSTED_PROXY_HOPS:'1'},{TRUSTED_PROXY:'127.0.0.0/8',TRUSTED_PROXY_HOPS:'1'},{TRUSTED_PROXY:'127.0.0.1,',TRUSTED_PROXY_HOPS:'1'},{TRUSTED_PROXY:'localhost',TRUSTED_PROXY_HOPS:'1'},{TRUSTED_PROXY:'127.0.0.1',TRUSTED_PROXY_HOPS:'01'},{TRUSTED_PROXY:'127.0.0.1',TRUSTED_PROXY_HOPS:'5'}])assert.throws(()=>networkIdentity(env))
})
test('C01 可信链拒绝空值、端口、zone、注入、重复和冲突转发格式',()=>{
 const identify=networkIdentity({TRUSTED_PROXY:'127.0.0.1',TRUSTED_PROXY_HOPS:'1'})
 for(const value of ['',',','1.2.3.4:80','[2001:db8::1]:443','fe80::1%en0','unknown','for=1.2.3.4','1.2.3.4\r\nX-Foo:x','\t1.2.3.4','01.2.3.4','1.2.3.4,,','a'.repeat(513)])assert.throws(()=>identify(request('127.0.0.1',{'x-forwarded-for':value})))
 assert.throws(()=>identify(request('127.0.0.1')))
 assert.throws(()=>identify(request('127.0.0.1',{'x-forwarded-for':'1.2.3.4'},['X-Forwarded-For','1.2.3.4','x-forwarded-for','5.6.7.8'])))
 for(const key of ['forwarded','x-real-ip'])assert.throws(()=>identify(request('127.0.0.1',{'x-forwarded-for':'1.2.3.4',[key]:'1.2.3.4'})))
})
test('C01 IPv6 规范化、IPv4 映射去重与 /64 防地址轮换',()=>{
 assert.equal(canonicalIP('::ffff:192.0.2.1'),'192.0.2.1');assert.equal(canonicalIP('0:0:0:0:0:ffff:c000:201'),'192.0.2.1')
 assert.equal(networkBucket('2001:DB8::1'),networkBucket('2001:db8:0:0:ffff::2'))
 assert.notEqual(networkBucket('2001:db8:0:1::1'),networkBucket('2001:db8::1'))
 const identify=networkIdentity({TRUSTED_PROXY:'::1',TRUSTED_PROXY_HOPS:'1'})
 assert.equal(identify(request('0:0:0:0:0:0:0:1',{'x-forwarded-for':'2001:db8::2'})),networkBucket('2001:db8::1'))
 for(const ip of ['','127.1','2130706433','0x7f000001','127.000.0.1','[::1]','::1%lo0','::1 '])assert.throws(()=>canonicalIP(ip))
})
