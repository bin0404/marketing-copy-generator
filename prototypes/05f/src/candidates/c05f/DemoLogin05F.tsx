// Author: 李斌. Inputs are optional and intentionally never read, stored, submitted or logged.
import {useRef,useState} from 'react'
import {Field05F} from './Dialogs05F'
import {demoIdentity05F} from './demoAccount05f'
import {demoReturn05F} from '../../shared/demoNavigation05f'
export default function DemoLogin05F(){
  const form=useRef<HTMLFormElement>(null),[error,setError]=useState('')
  const target=demoReturn05F(new URLSearchParams(window.location.hash.split('?')[1]??'').get('return'))
  const leave=()=>{form.current?.reset();window.location.hash=target}
  return <section className="p05-card p-5" aria-label="独立演示登录页面">
    <h2 className="p05-card-t">登录（演示）</h2>
    <p className="mt-3 text-[12.5px] text-[var(--mute)]">演示模式：账号和密码可以留空，不做真实验证。输入不会保存、发送或作为身份依据。</p>
    <form ref={form} autoComplete="off" className="mt-4 flex flex-col gap-3" onSubmit={e=>{e.preventDefault();form.current?.reset();const result=demoIdentity05F.login();if(result.ok)leave();else setError(result.message)}}>
      <Field05F label="账号（可留空）" htmlFor="demo-account"><input id="demo-account" className="p02-input" autoComplete="off" /></Field05F>
      <Field05F label="密码（可留空）" htmlFor="demo-password"><input id="demo-password" className="p02-input" type="password" autoComplete="off" /></Field05F>
      {error&&<p className="p02-err" role="alert">{error}</p>}
      <div className="flex gap-2"><button type="submit" className="p02-btn">进入演示</button><button type="button" className="p04-act" onClick={leave}>取消返回</button></div>
    </form>
  </section>
}
