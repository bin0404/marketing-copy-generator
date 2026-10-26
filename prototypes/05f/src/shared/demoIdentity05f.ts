// Author: 李斌. Display-only local identity. Never import into service authorization.
export const DEMO_IDENTITY_KEY = 'yunbi-v2-demo-identity'
export type DemoTier05F = 'guest' | 'free' | 'professional' | 'merchant'
export type DemoPaid05F = 'professional' | 'merchant'
export type DemoIdentity05F = {schema:1;tier:DemoTier05F;selected:DemoPaid05F|null}
export const demoCatalog05F = {
  guest:{name:'访客',copy:2,image:0,solution:0,brands:0},
  free:{name:'注册免费',copy:30,image:0,solution:0,brands:1},
  professional:{name:'个人专业版',copy:300,image:25,solution:12,brands:3},
  merchant:{name:'商家进阶版',copy:1000,image:60,solution:40,brands:10},
} as const
const fresh=():DemoIdentity05F=>({schema:1,tier:'guest',selected:null})
const paid=(v:unknown):v is DemoPaid05F=>v==='professional'||v==='merchant'
export function readDemoIdentity05F(raw:string|null):DemoIdentity05F {
  try {const v=JSON.parse(raw??'null');if(v?.schema===1&&['guest','free','professional','merchant'].includes(v.tier)&&(v.selected===null||paid(v.selected)))return {schema:1,tier:v.tier,selected:v.selected}}catch{}
  return fresh() // Never import a historical prototype member or a server tier.
}
export function createDemoIdentity05F(storage:Pick<Storage,'getItem'|'setItem'>) {
  const read=()=>{try{return readDemoIdentity05F(storage.getItem(DEMO_IDENTITY_KEY))}catch{return fresh()}}
  let state=Object.freeze(read());const listeners=new Set<()=>void>()
  const emit=()=>listeners.forEach(f=>f())
  const change=(next:DemoIdentity05F,message:string)=>{
    if(JSON.stringify(state)===JSON.stringify(next))return {ok:true,message}
    try{storage.setItem(DEMO_IDENTITY_KEY,JSON.stringify(next))}catch{return {ok:false,message:'演示状态保存失败，身份未改变，请重试'}}
    state=Object.freeze(next);emit();return {ok:true,message}
  }
  return {
    get:()=>state,
    subscribe:(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn)}},
    reload:()=>{const next=read();if(JSON.stringify(state)!==JSON.stringify(next)){state=Object.freeze(next);emit()}},
    login:()=>change(state.tier==='guest'?{...state,tier:'free'}:state,state.tier==='guest'?'已演示登录为注册免费；仅本浏览器，不创建真实账户':'当前已演示登录；身份未重复更改'),
    logout:()=>change(fresh(),'已演示登出为访客；历史业务数据保留，真实服务会话不变'),
    select:(tier:DemoPaid05F)=>paid(tier)?change({...state,selected:tier},`已选择${demoCatalog05F[tier].name}；未开通、未实际付款`):{ok:false,message:'请选择个人专业版或商家进阶版'},
    pay:()=>state.tier==='guest'?{ok:false,message:'请先使用「登录」进行演示登录'}:!state.selected?{ok:false,message:'请先在会员方案页选择个人专业版或商家进阶版'}:change({...state,tier:state.selected},`已演示为${demoCatalog05F[state.selected].name}；未实际付款，不开通服务端权益`),
  }
}
