import { useEffect, useState } from 'react'
import { api, demoMode } from './lib/api'
type Status = {authenticated: boolean; copyConfigured: boolean; imagesEnabled: boolean; imageReason: string}
export default function AccessPanel() {
  const [status,setStatus]=useState<Status | null>(null)
  const [token,setToken]=useState('')
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const refresh=()=>api<Status>('/api/status').then(setStatus).catch(()=>setMessage('后台暂不可用，请启动服务或联系管理员。'))
  useEffect(()=>{if(!demoMode) void refresh()},[])
  if(demoMode) return null
  const login=async (event: React.FormEvent)=> {
    event.preventDefault();setBusy(true);setMessage('')
    try {await api('/api/session',{token});setToken('');await refresh()}
    catch(error) {setMessage(error instanceof Error?error.message:'登录失败')}
    finally {setToken('');setBusy(false)}
  }
  return <div className="bg-[#E6ECE5] px-4 pt-3 text-sm text-[#1D3B32] sm:px-8">
    {status?.authenticated ? <div className="flex items-center gap-3"><span>私有访问已验证</span><button onClick={async()=>{try {await api('/api/logout',{});await refresh()} catch {setMessage('退出失败，请稍后重试。')}}} className="underline">退出</button></div> :
      <form onSubmit={login} className="flex flex-wrap items-center gap-2">
        <label htmlFor="access-token">私有访问凭证</label><input id="access-token" type="password" autoComplete="off" maxLength={256} value={token} onChange={e=>setToken(e.target.value)} className="rounded border border-[#1D3B32]/25 bg-white px-3 py-1" />
        <button type="submit" disabled={busy || !token} className="rounded bg-[#1D3B32] px-3 py-1 text-white disabled:opacity-50">{busy?'验证中…':'验证访问'}</button>
        <span>由管理员提供，请勿输入 AI 服务密钥。</span>
      </form>}
    {status && !status.copyConfigured && <p className="mt-2">文案服务尚未启用，请联系管理员。</p>}
    {message && <p role="alert" className="mt-2 text-[#B3341F]">{message}</p>}
  </div>
}
