// Author: 李斌. The only current account identity actions; no API client imports.
import {demoIdentity05F,useDemoIdentity05F,demoName05F} from './demoAccount05f'
import {demoLoginHref05F} from '../../shared/demoNavigation05f'
import type {Feedback05F} from './AccountParts05F'
export default function DemoControls05F({feedback}:{feedback:Feedback05F}) {
  const demo=useDemoIdentity05F()
  const run=(action:()=>{ok:boolean;message:string})=>{const result=action();feedback(result.message,result.ok?'success':'info')}
  return <div className="p05-sim ml-auto shrink-0" aria-label="本地演示身份操作">
    <span className="text-[11.5px] font-medium text-[var(--tide)]" role="status">演示 · {demoName05F(demo.tier)} · 未实际付款</span>
    <div className="p02-seg" role="group" aria-label="演示账户按钮">
      <button type="button" className="p02-seg-btn" onClick={()=>{window.location.hash=demoLoginHref05F(window.location.hash)}}>登录</button>
      <button type="button" className="p02-seg-btn" onClick={()=>run(demoIdentity05F.logout)}>登出</button>
      <button type="button" className="p02-seg-btn" onClick={()=>{window.location.hash='#/fusion/plans'}}>付费</button>
    </div>
  </div>
}
