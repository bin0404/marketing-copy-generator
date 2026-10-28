# Issue #9 服务端施工说明

作者：李斌

代码基线：`ci/05f-independent` / `3d7196ceff677cb360bf8cd920e99154ede77cf5`。本分支不修改原 D 款，不合并旧历史。

## T1 身份、持久化和权益

`server/database.ts` 使用 Node 内置 SQLite（WAL、事务、唯一幂等键）。账户采用 scrypt 密码摘要，浏览器只携带 HttpOnly/SameSite 会话；身份、权益和 owner 均由服务端决定。注册未包含短信/邮箱验证、找回密码或支付，不等同于生产账户系统验收。

已落实四档价格/额度、北京时间自然日/月、按月发放的年付权益、先预占后结算、并发限制、成功份数记账和独立供应商成本账本。会员授予只提供受信任本地管理方法，不提供浏览器升级权限。支付、续费和云资源开通均未实施。

P02/P03/P04 使用带 revision 的账户快照、事务保存及不可覆盖历史版本。保存冲突返回 409；页面等待确认后显示成功。访客草稿仅保留在独立标签页命名空间，登录不会自动合并原型/访客数据。

`Store` 为当前 SQLite 持久化适配器；未来 CloudBase 必须实现同等原子 reserve/settle、唯一 owner+key、状态版本条件更新、不可变历史和权限查询，禁止用多次非事务写入直接替换。当前没有创建云数据库。

前端服务模式通过 `VITE_05F_SERVER=true` 显式开启；不设置时仍为已审核的视觉演示，不得用其 localStorage 计数证明正式权益有效。服务模式的账户状态与数据由 `/api/05f/` 获取。供应商未配置时拒绝生成。

## 可见结构待确认

P05 原稿只有三档比较卡；新增专业/商家分档卡的结构未修改。当前账户实际额度和重置时间从服务端显示，价格使用已批准数据。完整四档比较、帮助文案和原型状态说明需要后续统一确认。

P01 原稿无图片数量选择器；服务端接受 0–9，现有重新生成按钮使用三张。建议在现有配图卡增加数量控件，需用户确认结构后实施。已有产品图仍是演示 SVG，不能伪装成上传授权的真实参考图；服务端提供已鉴权上传接口，已接入原有上传入口；原件不裁剪、不拉伸。

## 当前验证

T1 初检：前端 TypeScript、服务端 TypeScript 通过；4 项基础服务端测试通过。原型旧回归 34 PASS / 3 DEFERRED 保留原始状态，不能因此声称服务模式完成。最终结果见 [T3 验收记录](issue-9-acceptance.md)，服务端 22 项通过。

## T2 供应商与资产

APIMart 适配器实现提交、落库 task ID、轮询、图片转存；未知 POST 结果保留 `unknown`，不会自动重发。GET/转存失败重试原任务。取消停止用户交付和额度结算，并不承诺供应商免收费用；已提交供应商任务仍继续核对成本。超预算触发持久化关停。未确认成本的任务保持保守预算占用，需运营对账，不擅自计为零成本。

核准依据：[Seedream 4.5 官方参数](https://docs.apimart.ai/cn/api-reference/images/seedream-4.5/generation)、[异步任务状态](https://docs.apimart.ai/cn/api-reference/tasks/status)。使用服务端固定 `api.apimart.ai`；Seedream 4.5 仅使用 2K/4K，请求数与参考图合计最多 15。0 张绕过供应商。参考图只接受当前账户资产，按原始字节提交，不裁剪/拉伸。返回外链由 HTTPS 精确主机白名单、公网 IPv4 校验及固定 DNS 解析地址下载，不跟随重定向。临时外链不进入作品。

DeepSeek 采用[官方 Chat Completions JSON 输出接口](https://api-docs.deepseek.com/api/create-chat-completion/)，当前官方模型名通过 `DEEPSEEK_MODEL` 配置，默认 `deepseek-flash`。文案按每个平台/版本独立输出验证；截断或结构错误不算用户成功。未取得实际账单时保留成本预留，不能把请求估算冒充实际费用。

真实供应商请求必须同时配置服务端 Key、预算和 `ENABLE_PAID_PROVIDERS=true`。本任务未提供或读取真实 Key，全部测试使用注入 HTTP Mock。`APIMART_COST_UNIT=USD` 只能在运营确认供应商 `cost` 的币种后设置；默认 unknown，保留预算并记录 credits。首次付费联调须用户另行授权。对外收费前另行完成[商用许可](https://apimart.ai/terms)、网络可达性、账户安全及部署审核。

### 本机无付费启动

在 `prototypes/05f`，Node 22、pnpm 10.34.3：

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build:service
MOCK_PROVIDERS=true pnpm run serve:service
```

打开 `http://127.0.0.1:8787/#/fusion`。Mock 仅允许非 production 本机模式，不与 live 同开。默认监听 127.0.0.1，SQLite/资产写到忽略目录 `.data/`。此处启动本机预览不等于部署。

### 配置与接口

- `PUBLIC_ORIGIN`：同源地址；除 localhost 外必须 HTTPS，POST/PUT 校验 Origin 和 CSRF，不允许跨源凭据调用。
- `DATA_DIR`：私有数据库/资产目录；不要放在静态 dist 或公开目录。
- `APIMART_API_KEY`、`DEEPSEEK_API_KEY`：只由服务器环境安全注入，不写入 `VITE_*`。
- `APIMART_IMAGE_MODEL=seedream-4-5`、`APIMART_TIMEOUT_MS=60000`。
- `APIMART_IMAGE_RESERVE_MICRO_USD`、`DEEPSEEK_OUTPUT_RESERVE_MICRO_USD`：每交付单位的保守供应商预算；默认 0 拒绝真实调用。
- `DAILY_PROVIDER_BUDGET_MICRO_USD`、`USER_DAILY_BUDGET_MICRO_USD`：全站/每用户北京时间日预算，默认 0。
- `PROVIDER_CONCURRENCY=4`、`PROVIDER_REQUESTS_PER_MINUTE=30`：提交并发/速率限制。
- `GET /api/05f/session`：会话、CSRF、服务端权益；`POST /auth/register|login|logout`；`PUT /profile`。
- `GET /entitlements`；`GET|PUT /state/{sales,brands,library}`，写入 `{rev,value}` 并传 `Idempotency-Key`。
- `GET /resources/{brands,library}/{id}`：逐项鉴权；`POST /assets` 上传 base64 图片，`GET /assets/{id}` 仅本人访问。
- `POST /jobs`：类型、数量、完整需求、品牌修订及营销摘要；`GET /jobs/{id}` 查询；`POST /jobs/{id}/cancel` 停止用户交付。所有路径均在 `/api/05f` 下。

本阶段未新增第三方运行时依赖；Node 内置 SQLite 在 Node 22 仍有实验性提示。上线前需固定运行时版本、备份/恢复演练及容量治理。本地 Mock PNG 为本任务自行生成的纯色测试夹具，无第三方图片许可。


## 持久化边界与恢复

主要表：`users/sessions`（账户与会话摘要）、`states/state_history/operations`（owner+kind 快照、修订历史与幂等响应）、`quotas/jobs/usage_ledger`（owner+gate+period、任务、唯一结算）、`parts/provider_costs`（供应商子任务与独立成本）、`assets`（owner、原件路径和 digest）、`limits/settings`（限流与持久关停）、`worker_leases/retention_retry`（跨进程任务租约和下载重试）。DDL 位于 `server/database.ts`。

服务端使用事务预占和结算；取消不删除账本。已发布版本不能在现有作品内删除或改写；账户快照的旧修订另外保留在 `state_history`，删除当前作品不会擦除审计历史。没有自动导入用户原型数据。输入结构不合法时拒绝保存；存储故障时不把内存更新当成功。

同一任务仅一个 worker 持有租约，宕机租约到期后恢复；提交中失联仍标为 unknown，不重发。图片转存至少重试三次并跨越五分钟后，只结算已入库的成功原件；GET/转存重试不增加供应商生成 POST。未知供应商费用保留预算占用，实际费用超预留会关停后续提交。
