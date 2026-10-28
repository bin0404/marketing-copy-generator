import { hydrate05F, serviceMode05F } from './shared/service05f'
import { storageNotice } from './shared/storage'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

async function start() {
  if (serviceMode05F) { try { await hydrate05F() } catch { storageNotice('服务连接失败；账户和保存功能未就绪，请刷新重试') } }
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

}
void start()
