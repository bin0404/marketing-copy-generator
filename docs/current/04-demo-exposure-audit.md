# 云笔工坊AI｜免费演示与真实API隔离审计

作者：李斌

授权：[Issue #35](https://github.com/bin0404/marketing-copy-generator/issues/35)。精确基线：`13b923f56f671561e8a0181242303b70291cef84`，tree `607d1722a7da399665704f94d18303d125d26541`。本批单个堆叠Draft PR以`docs/05f-current-plan-premerge-audit`为base。采用 [固定交付规范](03-codex-delivery-standard.md)，最终SHA、tree及Actions链接在PR正文和交付回复逐项列出。

## 1. 结论及授权边界

本轮只在隔离本机和免费CI中验证两种候选方式，没有选择或部署生产方案。**纯静态原型不需要业务API；隔离Mock服务仍有真实会话、数据库和可达的注册登录路由，不能以隐藏UI代替接口隔离。正式生产和对外演示发布均未获准。**

先完成交付规范及01索引的独立本地提交，再做攻击复现和最小修复。生产实现仅两处非视觉改动：Vite开发/预览默认绑定改为`127.0.0.1`；HTTP Host校验提前到静态资源分支之前。没有修改API路径、认证/付费流程、会员规则、持久化结构、供应商适配、05F/V15组件或CSS。

此前ChatGPT对PR34独立确认的是GitHub文档和十二层祖先关系；没有独立复算本机临时merge SHA/bundle和工作区快照。本批不扩展该审核结论。

本批变更清单：

| 文件 | 作用 |
| --- | --- |
| `docs/current/01-current-plan.md` | 只增加交付规范索引 |
| `docs/current/03-codex-delivery-standard.md` | 固定GitHub优先交付规范与现行文档索引 |
| `docs/current/04-demo-exposure-audit.md` | 本审计、结果边界、风险与回滚 |
| `prototypes/05f/server/http.ts` | 既有Host检查前移 |
| `prototypes/05f/vite.config.ts` | dev/preview默认loopback |
| `prototypes/05f/server/demo-exposure.test.ts` | 6项合成HTTP/启动安全测试 |
| `prototypes/05f/tests/ci-safety.test.mjs` | 追加2项Vite绑定配置检查 |
| `prototypes/05f/tests/demo-exposure-e2e.mjs` | A/B各4项浏览器隔离验证 |
| `prototypes/05f/tests/ci-e2e.mjs` | 原97后追加8项及白名单摘要/截图、149文件视觉源码哈希；工作流文件保持不变 |

## 2. 两种候选演示方式

| 项目 | A：纯静态Mock原型 | B：单独隔离的无密钥Mock服务 |
| --- | --- | --- |
| 本轮实际对象 | 默认`vite build`产物，loopback Vite preview，无业务服务进程/数据库 | `VITE_05F_SERVER=true`构建＋loopback `createApp`合成夹具；另测试实际`server/start.ts`启动保护 |
| 浏览器身份 | localStorage演示身份；登录页显式确认、Plans选档确认、登出撤权 | 同一演示身份仍只控制本地高级Mock；服务会话独立，前端tier不提升真实owner或服务档位 |
| 网络及状态 | 已测试登录/选档/P05图片及方案Mock没有业务API请求或写请求；本地存储可被用户修改 | 初始化读取`/session`、账户/状态等同源API；合成真实会话仅用于服务测试，演示点击不注册、不支付、不调用供应商 |
| 直接探测API | GET可能被静态SPA回退为HTML（200不代表API成功）；POST返回404，没有注册/上传处理器 | 业务路由确实存在，session GET会写入访客/会话/限流记录；不等同于静态站 |
| 优点 | 无服务端身份、上传、账本和数据库暴露面，最小免费演示依赖 | 可验证owner/CSRF/额度、任务与SQLite/资产真实读写流程，仍全为合成数据和免费Mock |
| 边界 | 必须真的只发布静态产物且无同域API反代；本轮没有证明任意宿主/CDN如此配置 | 必须隔离测试数据、凭据和资源；旧注册/登录可达，不能直接作为公网“演示账号系统”发布 |
| 当前决定 | 候选，未批准部署 | 候选，未批准部署或正式认证 |

浏览器测试B使用已有`startHarness`，预置合成免费账户，不代表实际服务自动有这些账号或有HTTP提权接口。B的默认启动另以独立子进程检查：无供应商配置则生成返回503；显式Mock＋零预算可接受任务，但工作器在费用预留前拒绝，最终失败且无输出，不混淆“接受任务”和“成功生成”。本机`start.ts`不读取正式Key，测试环境仅传白名单变量，并加载Node回环网络限制。

## 3. 构建、监听和外部资源

- `src/shared/service05f.ts`只有`VITE_05F_SERVER === 'true'`启用服务模式；默认构建为原型。API使用相对`/api/05f`与`credentials: same-origin`，没有任意前端API域名开关。手动调用仍存在的客户端函数不是鉴权绕过，服务端独立校验。
- `server/start.ts`默认`PORT=8787`、`PUBLIC_ORIGIN=http://127.0.0.1:<port>`、DATA_DIR为`.data`、监听`127.0.0.1`。无配置时供应商关闭、预算0；显式Mock的非零默认值是合成账本预算，不是真实费用。本轮启动测试将Mock预算也设0。`NODE_ENV=production`不能启用Mock，`ENABLE_PAID_PROVIDERS=true`始终被CONTACT_VERIFICATION_REQUIRED启动保护拒绝，改该环境变量为false也不能解除代码门禁。
- 修复前Vite dev/preview默认`0.0.0.0:8443`；修复后默认loopback，`FIGMA_DEV_SERVER_HOST`显式覆盖仍保留。没有修改Figma线上文件；实际Make托管环境的显式变量、网关和访问控制未重新验证。不要将Vite开发服务直接用于对外生产。
- 当前构建会请求Google Fonts的CSS（fonts.googleapis.com，成功时可能继续请求fonts.gstatic.com字体）。包含Noto Sans/Serif SC、ZCOOL XiaoWei、Bodoni Moda、JetBrains Mono、Doto、Manrope、Unbounded；还有系统字体回退。字体失败时可操作导航、登录及Mock，**不意味着排版像素与在线字体完全一致**。本轮拦截外部请求验证回退，不下载这些字体、不改变字体或CSS。
- `.figma/make/site.json`当前没有启用Google Analytics、远程自定义脚本或社交图片；Vite插件具备这些配置能力，不代表本构建实际使用。当前图形主要为内联SVG/data图片与本地资源，纯浏览器Mock图片为固定素材。APIMart/DeepSeek地址在服务适配器中保留，不因字符串存在就表示发生调用。
- 浏览器测试仅放行当前loopback origin，阻止外部字体/CDN，禁止Service Worker并限制浏览器域名解析；Node测试使用原有网络guard。该测试约束不是生产防火墙，不证明宿主机所有进程或未来网页子资源永不外联。

代码入口：[构建配置](../../prototypes/05f/vite.config.ts)、[服务启动](../../prototypes/05f/server/start.ts)、[模式及同源请求](../../prototypes/05f/src/shared/service05f.ts)、[供应商启动拒绝](../../prototypes/05f/server/abuse.ts)、[字体](../../prototypes/05f/src/index.css)。本段相对路径读取本PR内版本；修复前依据为上述精确基线相同路径。

## 4. 实际HTTP路由、权限及写入

以下来自 [http.ts](../../prototypes/05f/server/http.ts)，不把隐藏入口记成删除。API共同检查精确Host、可信代理来源与C01请求限流；变更请求需同源Origin、JSON、有效会话/CSRF。可选X-05F-Owner不匹配则409；权限始终由会话服务端身份确定，非用户提交tier。无Access-Control-Allow-Origin放开跨域。

| 路由与方法 | 身份/权限 | 持久化或副作用 |
| --- | --- | --- |
| 非API GET静态资源/SPA | 本轮增加同一Host检查；不是业务登录权限 | 读取dist；无业务DB写入；不能用其200响应证明某API存在 |
| GET `/api/05f/session` | 可无会话，受访客创建/请求频率约束 | 创建访客、会话及限流记录，返回HttpOnly/SameSite=Strict cookie和CSRF；HTTPS才带Secure |
| POST `/auth/register`、`/auth/login` | 先取得访客会话和CSRF；同源JSON；注册/登录专用限流 | 注册创建免费账户和会话；登录验现有密码；不验证邮件、不提升为收费会员；旧会话注销 |
| POST `/auth/logout` | 有效会话/CSRF | 删除服务会话/清Cookie；与页面“演示登出”不同，后者只撤本地Mock权限 |
| PUT `/profile` | 非访客、当前owner、CSRF | 修改该账户资料，不能升级tier |
| GET `/entitlements` | 当前会话 | 查询档位/用量/重置；仍有通用请求限流写入 |
| POST `/creation/estimate` | 会话/CSRF/owner一致 | 校验平台/版本/图片数量，返回估算，不创建生成任务、不扣生成量 |
| GET/PUT `/state/{sales,brands,library}` | 当前owner；PUT还需幂等键、修订号与结构/权益校验，访客不可正式云保存 | owner隔离的状态、修订及幂等操作，历史版本保护不变 |
| GET `/resources/{brands,library}/{id}` | owner及存在性检查 | 读取归属资源；跨账户404 |
| POST `/jobs` | 会话/CSRF/owner、幂等、权益、防刷与生成开关 | 创建任务与额度预留；工作器执行Mock或被门禁拒绝；接受202不等于调用供应商 |
| GET `/jobs/{id}`；POST `/jobs/{id}/cancel` | owner；取消还需CSRF | 查任务或取消/释放相应预留；跨owner不可读/取消 |
| POST `/assets`；GET `/assets/{id}` | 上传需非访客/CSRF及频率限制；读取需owner | 完整图片解码与C06统一容量，写合成资产或读取受保护图片；跨账户404 |
| `/upgrade`、`/payments`、`/auth/verify`等 | 当前没有对应处理路由 | 经过共同校验后404；没有创建订单、支付或邮件发送 |

GET API同样可能写限流，`/session`还写会话，所以不能概括为所有GET无副作用。错误Host在本轮修复后先拒绝，不返回静态页、不创建会话。跨Origin写请求与预检被拒绝；本轮不是全面渗透测试，不覆盖所有协议混淆、反向代理拓扑和宿主配置。

## 5. 先复现、后最小修复

| 编号/级别 | 原问题与证据 | 最小变化与结果 |
| --- | --- | --- |
| D35-01，P1（公开暴露前） | 原HTTP先返回静态页，再检查API Host；原始Node HTTP发送foreign.invalid Host可读静态shell（200） | 将已有Host校验前移到静态分支前；静态/API错误Host均403，不改正常Origin、API路径或注册语义 |
| D35-07，P1（本机误暴露） | 原Vite默认dev/preview host均为0.0.0.0；无环境配置也监听全部网卡 | 两处默认改127.0.0.1；显式Figma host覆盖保持，未更改页面或CSS |
| 旧注册接口可达，发布阻断 | 合成HTTP可注册免费账户，页面隐藏不能关闭该能力 | 按授权保留原接口/数据库，不擅自删除或启用正式验证；对外Mock服务须另批访问隔离和认证策略 |

在精确PR34的额外隔离基线工作树执行新增测试后，仅D35-01、D35-07失败（13项中11通过、2预期失败）；修复后针对性13项全通过。复现日志仅本机保留，尚非ChatGPT独立取得；GitHub可读取测试源码、修复diff和最终CI回归。最初测试夹具曾遇到语法、macOS临时目录符号链接及Fetch忽略自定义Host等问题，已修正为原始HTTP和realpath后重跑；不把夹具错误冒充产品漏洞。未经授权没有修改真实注册/登录接口或数据迁移。

## 6. 测试、视觉与GitHub证据

本地环境：Node24.22.0、pnpm10.34.7、Playwright1.64.1；从公开浏览器发行下载固定版本无头Chromium用于免费测试。所有数据为合成，测试不使用真实Key。新tests路径触发已有05F和浏览器CI，本批不修改工作流或收费套餐。

| 范围 | 执行与结果边界 |
| --- | --- |
| 根工程 | 原14测试、TypeScript、生产构建、依赖审计 |
| 05F类型和构建 | 原始前端及服务TypeScript、原型/服务两种生产构建 |
| 服务测试 | 原150＋本轮6项＝156；覆盖Host、身份篡改、旧认证入口、owner隔离、启动保护和零预算Mock |
| CI安全测试 | 原5＋Vite默认/显式host2项＝7 |
| 业务回归 | 34 PASS＋U07/U11/U26三项DEFERRED，不计通过 |
| 浏览器 | 原97及43复制断言保留；新增A/B各4项，共8项隔离检查，本机105项均通过，原43条复制断言通过；GitHub独立运行结果以Actions产物为准 |
| C07 | 两个不安全反例仍按预期失败、合成18表及资产CLI恢复验证保留 |
| 依赖 | 两工程本轮审计0公告；不是全量原生漏洞或商业授权证明 |

新增浏览器用例逐项检查：可留空登录/输入不出浏览器；选档确认及实际图片/方案Mock且无API写入；外部字体失败后五页面导航和登出撤权；静态API实际不存在与服务真实会话不受localStorage tier影响。本次路径观察到原型0次API请求、服务模式5次API GET；两种方式均0次浏览器API写入、0次供应商调用，外部字体请求均被阻断。观察网络仅输出安全计数和域名，不上传Cookie、请求正文、真实会话DB或身份token。

生产实现只改HTTP的校验顺序与Vite监听默认值，全部149个视觉相关文件按PR34逐字节保护。此处是文件哈希证明，不是新旧整页像素相等或全面动画验收。新截图是离线字体回退下的合成Mock操作证据，不能拿它证明字体在线/离线外观相等。

GitHub现有`05f-verification`产物提供服务原始日志、业务/审计JSON和C07摘要（14天）；`05f-browser-safe-evidence`提供原97及新增8项摘要、合成PNG（7天）；根审计产物7天。视觉文件清单为`visual-source-sha256.json`（绑定实际checkout HEAD，149个路径/字节数/SHA-256）；新增摘要为`demo-exposure-summary.json`，原`summary.json`保留97的六套计数并增加`exposureChecks`，不能把8项混入原97。以PR正文对应最终head的Actions结论为准，运行未完成不能记为成功。产物过期后相应证据不足。

## 7. 隐私、未测边界与后续准入

- 只上传白名单合成结果与计数；本机原始日志、临时数据库和历史快照不进入GitHub。CI进程从白名单环境构造测试环境，清除真实供应商变量。失败诊断不能借此扩大上传范围。
- C01可信代理、防刷、owner/CSRF、C03预算/unknown对账、C05解码/C06容量、C07恢复及付费启动保护保持。没有启用真实认证、验证码、支付或模型调用。
- 未验证中国大陆电信/联通/移动无VPN访问、生产域名/反代配置、备案/隐私/AI标识、供应商商业授权、正式费率/tokenizer、生产RPO/RTO、OS级图片CPU/RSS与多主机容量。仍NO-GO。
- Google Fonts可达性与本地字体托管方案需另审；不能未经批准改字体。未来CDN/宿主注入脚本、Service Worker、CSP/嵌入限制、DoS与真实代理链不是这8项浏览器测试的完整覆盖。
- A若对外发布，须另批“仅静态产物、无API反代”及外链资源策略；B若对外演示，须先决定访问控制、测试数据清理/保留及资源上限，并处理现有注册路线与正式身份的边界。不自动选择邮箱商或部署。

## 8. 非GitHub证据缺口与回滚

默认无需用户上传完整ZIP。下列材料仍在本机，GitHub审阅者无法仅靠绝对路径独立取得：

1. 修复前精确PR34工作树的攻击复现原始日志及最初夹具诊断；影响是修复前执行记录未被远端独立重跑。GitHub有原基线、测试和修复diff，可另在隔离克隆复跑；必要时提供单独脱敏小包。
2. 历史25个工作区（含PR33本地模拟merge）、119个验收文件及两个依赖链接的私人前后快照；GitHub无法证明用户Mac文件未变。
3. 本机截图、进程/端口与临时合成数据库原始执行记录；Linux Actions有对应测试和合成证据，但不能冒称独立检查过Mac原件。
4. PR33遗留本地merge bundle/哈希的原始包；属于历史审计，不把本次GitHub CI扩展为已独立验收。

需要时先说明具体缺口，再按主题提供独立可读的小型脱敏包；不公开上传私人路径、工作区记录或数据库。本轮不默认要求用户重复上传ZIP。

回滚：在新的获准分支revert本批提交，仅恢复Vite host默认和HTTP原校验位置、移除新增测试/交付文档，数据与会员结构无需迁移；安全修复撤回将恢复已知暴露面，须评估后批准。不得reset历史工区、强推、改main或旧PR。完成单个堆叠Draft PR后停止，交ChatGPT审核。
