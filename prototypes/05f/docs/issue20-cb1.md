# Issue #20｜C-B1 可信代理与匿名防刷修复报告

作者：李斌

日期：2026-10-26（北京时间）

范围：C01 非视觉修复；C02 仅隔离 Mock 与决策准备。**不能上线，等待 ChatGPT 独立审核。**

## 1. 基线与保护范围

已完整读取 Issue #20、#19、#18 的正文/评论，以及 PR #17 正文和全部 5 条 review。Issue #20 明确授权本轮实现，覆盖此前只读审计阶段的停止点。

- 仓库：`bin0404/marketing-copy-generator`。
- 精确基线：PR #17，`52319e160efee1f83e1dd7960e47d62ea52d9e96`；tree `21ef114ce7346928b99d1ced26a36ac73c7a5d28`。
- 独立 clone 与分支：`05F-Issue20-CB1-20261026/checkout`，`fix/05f-c01-trusted-proxy`。
- 当前独立 clone 没有配置邮箱；本次提交仅使用 `bin@localhost` 占位邮箱，作者和提交者均为李斌，不改全局或已有历史。
- Draft PR 的 base：`feat/05f-v15-stage-b-service-wiring`；本次不修改该分支、main 或任何既有 PR。
- 开始时 main 为 `edbaf78ae1281435ac91c5216801f64967222bc5`。原有 17 个本地仓库/工作树状态、未提交差异和未跟踪文件哈希单独留档，不清理用户文件。
- Issue #18 原证据 ZIP 重新验证 CRC 及 124 条文件哈希；ZIP SHA-256：`69197d5fec4820eb46041887526bcad556756ca64c95bfae475afe8d0f3bd5d1`。
- 本报告不在正文嵌入自己的提交 SHA；最终 SHA、远程 CI 和 PR 地址以同包 `delivery.json` 为准，防止自引用及过期。

## 2. C01 根因、修复与边界

### A02 修复前复现

在 PR #17 精确源码、隔离 SQLite、loopback 下执行原 A02 探针：同一 socket 下前 10 次新访客会话成功，第 11 次返回 429。日志是本轮重新运行，见 `baseline-a02.log`、`audit-probes/results.json`；不是复制旧报告。

旧实现将代理 TCP 地址当作所有用户的地址，按 UTC 日发放 10 个访客；每个新 Cookie 又有独立的 2 份产品额度。两个问题分别造成共享代理误封与不断创建访客的滥用空间。

### 网络来源解析

新增 `server/network.ts`：

- 未配置时，仅使用 TCP peer；忽略客户端自报的 X-Forwarded-For、Forwarded、X-Real-IP。
- 需要受信代理时，必须同时提供 `TRUSTED_PROXY`（最多 16 个精确 IP）与 `TRUSTED_PROXY_HOPS`（1–4）。禁止通配符、CIDR、仅配一项、非法地址。**没有默认信任内网或 loopback。**
- 只有 TCP peer 已在显式列表中，才接受单个 XFF；链长度必须精确匹配，除客户端外的每一跳都必须受信。重复 XFF、冲突的 Forwarded/X-Real-IP、端口、zone、空项、非法 IP、异常控制字符均拒绝。
- IPv4-mapped IPv6 与 IPv4 归一；IPv6 来源按 /64 计入防刷桶，避免仅变更接口地址绕过。
- 可信链缺失/格式不符返回 400；不可信 peer 的转发头完全不参与身份判定。Host/Origin 校验仍使用原始请求头，不信任转发后的 host/origin。

部署前仍须证明实际入口拓扑：边缘代理必须覆盖用户传入的 XFF、删除冲突头，后续代理按约定追加，且应用不可经意外短链到达。此轮只是模拟可信代理头和实际 loopback HTTP 测试，**不是生产反向代理配置或大陆网络实测认证**。代理可信模型参考 [Express 官方代理安全说明](https://expressjs.com/en/guide/behind-proxies/)，没有引入 Express 依赖；IP 语法由 Node `net.isIP` 验证。

### 分层防刷

新增 `server/abuse.ts`，下列为服务运行安全上限，**不是会员权益**。产品访客每日 2 份、免费账户每月 30 份，以及其他已批准价格/额度/平台均未更改。

| 计数对象 | 同来源 | 全局 | 窗口 |
|---|---:|---:|---|
| 全部 API 请求 | 1200 | 12000 | 固定分钟 |
| 新访客发放 | 60 | 1200 | 固定分钟 |
| 新访客发放 | 200 | 10000 | 北京时间自然日 |
| 注册尝试 | 30 | 1000 | 固定小时 |
| 登录尝试 | 120 | 1200 | 固定分钟 |
| 创建任务 POST | 120 | 1200 | 固定分钟 |
| 上传请求 | 100 | 1000 | 固定分钟 |
| 其他写请求 | 600 | 6000 | 固定分钟 |
| 匿名任务请求份数 | 40 | 2000 | 北京时间自然日 |

原登录联系方式每分钟 10 次限制保留，并修复去空格/大小写归一时机，避免同一账号使用空格变体绕过账号桶。

- 通用 API 保护在认证前，高成本路由保护在读取请求体前；格式、CSRF、账户所有权及旧权限检查保留。
- 访客身份与首次网络来源绑定，数据库仅新增 `guest_sources` 表，保存来源桶的 SHA-256。该哈希属于可关联的假名化数据，不等于匿名或不可逆的个人信息保护。
- 每个匿名任务同时计入初始来源和当前来源（相同则去重）及全局份数。换 Cookie 不重置来源计数；持同一 Cookie 换 IP 仍受初始来源约束。旧数据库没有绑定的访客共享保守的 `legacy-unbound` 桶，同时计入当前来源，不推断历史 IP。
- 每次任务预占和安全份数计数处于同一 SQLite `BEGIN IMMEDIATE` 事务。拒绝不产生新任务、不扣产品额度、不留下半笔安全计数。
- 已有任务同幂等键重放不重复扣产品额度或匿名份数；HTTP 请求频率仍计数。0 图片不计匿名份数、不调用供应商。失败/取消不退还防刷份数，避免通过故意失败刷任务；原产品额度结算保持不变。
- 原 `Store.rate` 改为单条条件 UPSERT；新计数同样使用条件 UPSERT/RETURNING。保留旧 key/period 格式，使已有计数不会因升级被抹掉。远程 CI 首次发现并发打开数据库在 WAL 初始化阶段发生锁竞争：现将原有 5 秒 busy_timeout 提前到 WAL 和表初始化之前，并增加“外部独占锁→释放→成功打开”的确定性 worker 测试；没有跳过并发用例或放宽阈值。参考 [SQLite UPSERT 文档](https://www.sqlite.org/lang_upsert.html)。
- 新保护返回 429、错误码（如 `ANONYMOUS_SOURCE_LIMIT`）及 `Retry-After` 秒数；复用已有“请求过于频繁，请稍后再试”提示。恢复方式是等待对应窗口结束；不建议通过换账号/网络绕过。

安全上限可以减少无成本滥用，但不能证明“一人一号”；分布式代理仍可能分散来源，固定窗口边界允许短时突发。共享 NAT 的 11 人各生成 1 份已通过，超过 40 份/日的同一出口仍可能受限；这是当前非视觉安全折中，不能声称所有 NAT 规模都无误伤。未来需要 C02、挑战机制及实际容量数据再评审。

### 未验证账户和付费开关

C02 尚未接入，因此当前没有可信的联系方式验证状态。`start.ts` 在初始化数据库、供应商或监听之前执行 release gate：`ENABLE_PAID_PROVIDERS=true` 一律拒绝启动（`CONTACT_VERIFICATION_REQUIRED`）；不新增绕过开关。保持默认关闭及真实预算 0，本地非 production Mock 可用。此限制作用于当前所有账户，不暗中把格式注册用户视为已验证；未来正式启用需要另行批准 C02 与上线代码。不能把本轮 Mock 的模拟成功算作 APIMart/DeepSeek 实际成功。

## 3. C02 方案与 Mock（尚未修复 A03）

当前注册仍是格式校验＋密码，没有真实邮件/短信持有验证。没有添加 HTTP 验证路由、账户 verified 标记、用户界面或任何真实发送接口。

新增 `server/fixtures/contact-verification.mock.ts` 及 3 项单测，仅由测试导入：可替换的 `MockDelivery` 接口；邮箱/短信渠道占位；挑战绑定 owner、联系方式、渠道及用途；随机六位、摘要保存、单次消费、重放拒绝、到期拒绝、错误次数限制、重发失效旧码。全部返回 `mockOnly:true`，不授予账户身份或权益。

Mock 使用 5 分钟有效期、5 次错误、60 秒重发冷却，仅为测试参数示例，**不是已批准的正式产品政策**。纯内存、进程内实现，不能直接作为生产验证服务；生产版本需持久化、原子消费、服务端密钥 HMAC/pepper、全局/来源/联系方式发送配额、防枚举、日志脱敏、审计和删除周期。

| 决策项 | 邮箱验证码 | 短信验证码 |
|---|---|---|
| 费用 | 供应商套餐、每封/批量、退信及域名配置费用待报价；未查询/购买套餐 | 按地区、条数、签名/模板等报价；未购买服务或指定供应商 |
| 大陆可达性 | 需对国内邮箱送达、垃圾箱、延迟和域名 DNS/认证进行实际验收 | 需符合供应商准入、签名模板等要求，实测国内各运营商、失败重试；不假定全网可达 |
| 证明能力 | 证明当次控制邮箱，不证明自然人唯一 | 证明当次控制号码，不证明实名/唯一或永久持有 |
| 账户恢复 | 邮箱丢失/换绑、旧联系方式通知、全端撤销策略另行定义 | 停机、换号、号码回收、换绑风险另行定义 |
| 防刷 | 一次性邮箱/多邮箱与验证码猜测、发信轰炸需单独保护 | 短信轰炸/接码平台、多号码及计费损失需单独保护 |
| Figma 待确认 | 发送/输入验证码、倒计时、过期/重试/成功、换绑/找回提示 | 同左，另需号码格式与地区交互范围确认 |

后续先由用户选择验证方式和预算，再审核接口契约、供应商及隐私/合规要求，最后由 Figma 确认可见交互。账号找回、全端会话撤销、注销与数据删除是独立验收；当前 logout 只撤销单会话。

## 4. 本轮测试与证据

本机 Apple Silicon macOS，Node 24.22.0、pnpm 10.34.7；远程现有 CI 使用 Node 22，具体 CI 运行和结论见 `delivery.json` / `github-ci.json`。没有改 CI 配置、lockfile 或依赖。

| 项目 | 本机结果 | 原始记录 |
|---|---|---|
| 根 TypeScript / 生产构建 | PASS | root-types.log / root-build.log |
| 根测试 | 14 PASS | root-tests.log |
| 05F 前端及服务端 TypeScript | PASS | frontend-types.log / server-types.log |
| 05F 原型/服务生产构建 | 均 PASS | prototype-build.log / service-build.log |
| 服务端免费 Mock | 73 PASS = 原有54 + C01新增16 + C02新增3 | server-mock.log |
| 新安全测试单独运行 | 16 PASS | security.log |
| 业务回归 | 34 PASS，3 DEFERRED（U07/U11/U26） | regression.log / unit-results.json |
| 现有浏览器 | 51 PASS = 23 + 24 + 4 | targeted、existing-e2e、existing-links |
| 真实浏览器剪贴板 | 43 次逐字相等 | targeted/results.json |
| 新安全浏览器 | 4 PASS | c01-browser/results.json |
| 浏览器页面运行错误 | 0 | 各结果 JSON errors |

新增安全用例覆盖默认/合法/非法代理配置、伪造及重复/冲突转发头、IPv4/IPv6、同代理多来源、共享 NAT、Cookie 重置、来源轮换、北京日边界、幂等与 0 图片、配额/owner/CSRF/Host/Origin、登录登出、禁用付费入口。四个 Node worker 并行连接同一 SQLite：48 次尝试中原子计数恰好允许 17 次；匿名任务恰好允许 40 份，重开数据库仍保留计数。

新浏览器用例通过实际 Chromium 和隔离 HTTP 服务验证 21 个来源、第 11 个访客不误封、同源 20 个新 Cookie 共 40 份后拒绝、错误提示沿用旧组件、其他来源仍可生成。使用请求头模拟代理，未部署真实代理。首次 PR 事件 CI 的 72 项中 1 项并发启动失败（原始日志 ci-initial-failure.log）；修复初始化顺序后新增 1 项，共 73 项，并重跑最终 CI。初次新增浏览器用例在表单改变后未等待异步额度预估，提示断言超时；只修正测试等待，重新执行 4 项全部通过，没有更改页面逻辑。

`screenshots` 原图保留于各套件目录；`visual-source-hashes.json` 对比全部原有 05F src 代码/样式/Logo/字体/动效/资源，以及原 D 款源文件和业务策略/配置，要求内容哈希完全相等。此轮不宣称重做像素差分；采用冻结源码哈希＋本批浏览器截图，不覆盖之前的 21 像素差异证据。

完整命令、原始失败/最终成功日志、文件清单、提交补丁、前后本地/远端保护检查、哈希及 CI 由证据 ZIP 收录。开发期失败日志不计入最终通过；providerCalls 字段来自 MockProvider，不是真实付费调用。

## 5. 修改文件清单

| 文件（均位于 prototypes/05f/） | 修改用途 |
|---|---|
| server/network.ts | 可信 peer / 精确代理链 / IP 归一 |
| server/abuse.ts | 安全计数、原子条件更新、付费入口 gate |
| server/database.ts | 来源绑定、注册/登录保护、匿名份数原子预占 |
| server/http.ts | 应用可信来源、请求保护、Retry-After |
| server/engine.ts | 仅传递服务端解析的来源参数 |
| server/start.ts | 验证代理配置并执行 release gate |
| server/network.test.ts | 来源解析反例 |
| server/abuse.test.ts | HTTP/并发/限额/安全回归 |
| server/fixtures/contact-verification.mock.ts | C02 纯测试接口 |
| server/contact-verification.test.ts | C02 纯 Mock 验收 |
| tests/c01-browser.mjs | 新增免费浏览器安全检查 |
| docs/issue20-cb1.md | 本报告、C02 方案及回滚 |

## 6. 回滚与下一步

1. 本次只添加独立 Draft PR；不合并时，可继续使用未修改的 PR #17，无需动 main。
2. 如后续已部署并需回退，应先停新请求/worker、备份数据库和资产并验证恢复，再经审核 revert 本批提交或使用上一个已验版本；禁止 force push、reset 用户分支或删除数据库。
3. 新表为附加结构，旧代码不会读取，可保留；不要为了回滚删除用户、任务、额度或来源计数。原有限流 key/period 未改。
4. 回到 PR #17 也会失去本轮可信代理和匿名防刷保护，且移除新的付费启动 gate。因此必须保持 `ENABLE_PAID_PROVIDERS` 非 true、真实预算 0，并禁止对公网开放旧漏洞版本；回滚不是上线许可。
5. C01 需本次独立复审；C02、账户全生命周期、运维备份/容量、成本计费、授权与合规、大陆网络可达性等其余上线阻断仍待各自任务，不在本批宣布完成。没有进行 C03 及后续功能、支付或部署。

交付后停止，等待 ChatGPT 复核。
