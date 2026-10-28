import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Store } from './database.ts'
import { period, generationInput } from './policy.ts'
const copy = (count=1) => generationInput({kind:'copy',prompt:'完整商品需求',count,platforms:['小红书'],versions:count})
test('北京时间日/月/闰月/跨年边界',()=> {
 for(const [time,daily,end] of [['2026-12-31T15:59:59Z',true,'2026-12-31T16:00:00.000Z'],['2026-12-31T16:00:00Z',false,'2027-01-31T16:00:00.000Z'],['2028-02-28T16:00:00Z',false,'2028-02-29T16:00:00.000Z']] as const) assert.equal(period(Date.parse(time),daily).resetAt,end)
})
test('账户隔离、密码校验、会话撤销、服务重启持久化与版本冲突',()=> {
 const dir=mkdtempSync(join(tmpdir(),'05f-')); let s=new Store(join(dir,'db'))
 try {const a=s.register('a@example.com','password123','账户甲','a'), b=s.register('b@example.com','password123','账户乙','b')
 assert.throws(()=>s.login('a@example.com','wrong','a'));assert.equal(s.login('a@example.com','password123','a').user.id,a.user.id)
 const write=()=>s.saveState(a.user.id,'sales',0,{records:[1]},'same-key',(_,v)=>v)
 assert.equal(write().rev,1);assert.equal(write().rev,1);assert.equal(s.state(b.user.id,'sales').value,null)
 assert.throws(()=>s.saveState(a.user.id,'sales',0,{},'new-key',(_,v)=>v),/其他设备/)
 s.close();s=new Store(join(dir,'db'));assert.deepEqual(s.state(a.user.id,'sales').value,{records:[1]});assert.ok(s.authenticate(a.token));s.logout(a.token);assert.equal(s.authenticate(a.token),null)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})
test('事务预占、幂等、最后一份额度、多连接竞争、失败释放',()=> {
 const dir=mkdtempSync(join(tmpdir(),'05f-')),s=new Store(join(dir,'db')),s2=new Store(join(dir,'db'))
 try {const a=s.guest('a').user.id;const j=s.reserve(a,'same-key',copy()); assert.equal(s.reserve(a,'same-key',copy()).id,j.id);assert.throws(()=>s.reserve(a,'same-key',copy(2)),/幂等/)
 const second=s2.reserve(a,'second-key',copy());assert.throws(()=>s.reserve(a,'third-key',copy()))
 s.settle(a,j.id,[{title:'实际交付'}],'completed');s2.settle(a,second.id,[],'failed');s.reserve(a,'last-key',copy());assert.throws(()=>s2.reserve(a,'overflow',copy()),/额度不足/)
 assert.equal(s.entitlement(a).gates.copy.used,1)
 }finally{s.close();s2.close();rmSync(dir,{recursive:true,force:true})}
})
test('跨周期在原周期结算；年费权益按月；会员切换不清空已用',()=> {
 let now=Date.parse('2026-12-31T15:59:59Z');const s=new Store(':memory:',()=>now)
 try {const a=s.register('a@b.com','password123','测试账户','a').user.id;s.grant(a,'professional',now+365*86400000);const j=s.reserve(a,'x',copy(2));now+=2000;s.settle(a,j.id,[1],'partial');assert.equal(s.entitlement(a).gates.copy.used,0);assert.equal(s.entitlement(a).gates.copy.limit,300)
 const k=s.reserve(a,'y',copy());s.settle(a,k.id,[1],'completed');s.grant(a,'merchant');assert.equal(s.entitlement(a).gates.copy.used,1);assert.equal(s.entitlement(a).gates.copy.limit,1000)
 s.grant(a,'professional',now-1);assert.equal(s.entitlement(a).gates.copy.limit,30)
 }finally{s.close()}
})
