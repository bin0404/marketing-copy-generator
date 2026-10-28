# 云笔工坊AI｜安全与运维

作者：李斌

## 纯静态候选的本地准入（Issue #41）

新门禁 `node scripts/static-demo-readiness.mjs` 在仓库根目录运行，依赖仍使用05F锁文件。它拒绝根/05F目录中的`.env*`，白名单传递构建环境，显式`VITE_05F_SERVER=false`，不传Key，构建原始production产物并只用loopback预览。检查多种凭据格式、数据库、源码映射、个人绝对路径、文件白名单和域名清单，再用真实浏览器证明确认式模拟登录/开通、固定Mock和本地恢复。门禁不启动正式认证、支付或服务数据库。

本地结果：API路径GET是index HTML回退，POST为404，无服务JSON成功；浏览器操作没有API请求。该“静态”候选仍引用Google Fonts，所有外网请求在测试中被拦截；回退字体可用不证明已确认字体视觉一致。大陆三网无VPN、生产Host/HTTPS/缓存/CSP及公开托管均未验证。未来须使用独立静态origin，不与真实认证、支付或服务端API共享权限边界；不会把保留的Mock服务直接暴露公网。

报告、精确构建hash、缓存/Host行为、受阻网络和测试来源见[06 静态准入报告](../current/06-static-demo-release-readiness.md)。CLI只是验收工具，不是部署工具；旧安全接口和所有生产阻断仍保留。

## 当前运行边界

Issue43增加[独立localhost宿主](../../scripts/static-host-fixture.mjs)，仅提供审核过的五文件、GET/HEAD和精确Host；非公开路径404，错误Host/Origin403，非常规方法405，编码/穿越歧义400。当前页面使用hash路由，不对任意路径回退首页。HTML/favicon/robots重验证，带hash JS/CSS一年immutable，错误no-store。CSP禁止脚本内联/eval/连接，样式元素仅同源及Google CSS，既有React样式属性单独允许；不改CSS和字体。HTTP与真实浏览器的本地演练见[07报告](../current/07-static-host-policy-readiness.md)，不是生产部署配置；HTTPS/HSTS/CDN须另验。

凭据清单新字段来自实际白名单与强制开关断言：`credentialsForwarded:false`表示不向构建透传凭据环境变量，`credentialIsolationChecked:true`表示这些断言已执行。不能推断父进程没有凭据或允许的工具路径没有私密文件。旧Issue41 JSON保留当时字段，新CI生成新清单。

本手册只指导免费、本机、合成数据的检查。**生产仍为 NO-GO**。正式认证／支付／真实供应商不因安全测试通过而获准启用。代码保留真实注册登录形式的路由；UI 收起不等于网络接口消失，公开部署前仍须单独评审。不要把演示 localStorage tier 当授权，不靠隐藏按钮防越权。

| 控制 | 已实现／免费验证 | 尚未证明 |
| --- | --- | --- |
| C01 代理／防刷 | [network.ts](../../prototypes/05f/server/network.ts)、[abuse.ts](../../prototypes/05f/server/abuse.ts)；不信任客户端伪造代理头，持久限流 | 真正反向代理拓扑、分布式攻击、大 NAT 公平性 |
| C03 费用 | [engine.ts](../../prototypes/05f/server/engine.ts)；先预留、持久任务、实际账单、unknown 留账、超额紧急停机 | 真实 tokenizer／费率／供应商账单精度和最大费用 |
| C05 完整解码 | PNG CRC/结构、JPEG完整标记＋[image-decode.mjs](../../prototypes/05f/server/image-decode.mjs)实际像素解码 | 原生 decoder 的 OS 级 CPU/RSS 硬限制、所有漏洞免疫 |
| C06 容量 | [assets.ts](../../prototypes/05f/server/assets.ts)统一上传/生成、owner＋全局事务计量、物理目录核对 | 多主机共享盘和生产容量规划 |
| C07 备份 | SQLite在线备份原语用于离线受控快照、18表/资产/账本/任务核对 | 生产 RPO/RTO、异地加密与恢复演练 |
| C11/C12 | 固定依赖、公开公告审计、免费浏览器 CI | 永久无漏洞、商用全部授权或生产可达性 |
| PR #36 隔离 | 静态页面没有服务 API；Mock 服务拒绝越权／真实供应商启动 | 对公网部署的许可或实测 |

### 代理、会话和预算

TRUSTED_PROXY 是明确 IP 列表（最多16），TRUSTED_PROXY_HOPS 为1–4且配套。非可信 peer 的转发头忽略；可信 peer 必须单一、精确长度的 X-Forwarded-For，拒绝混合 Forwarded/X-Real-IP，链中后续代理均可信；IPv6 按 /64 限流。不要随意设成所有地址。限流有来源和全局两层：API 1200/12000每分钟、jobs120/1200、upload100/1000、write600/6000；另有 guest 每分钟60/1200、每天200/10000、注册每小时30/1000、登录每分钟120/1200、匿名交付单位每日40/2000。它们是运行安全阈值，不改变访客2份/日的产品权益。

费用单位为微美元整数（1 USD=1,000,000 micro-USD）；会员次数和费用是两本账。供应商 quote 必须为正安全整数；调用前持久预留，实际成本已知才对账。unknown 的未结预留跨日／月仍计入安全预算；全局和每用户日/月/累计六重预算、并发和速率同时约束。对账需可信本地操作与 evidence ID；冲突或实际超预留触发 emergency-stop，不自动抹账或重新生成。没有 HTTP 对账／提权后门。

### 图片与存储

仅 PNG/JPEG，解码字节大于24且不超过10 MiB；单帧、边长大于14、总像素≤36,000,000、宽高比1/3–3。子进程墙钟5秒、JS heap192 MiB、sharp超时3秒和并发1；原生内存并不受 JS heap 完全限制，不能写成已实现 OS 容器隔离。原图不裁剪、拉伸或重编码保存。下载只允许 HTTPS、443、白名单域名及受控 DNS/IP，不跟随任意用户 URL；默认域名 `upload.apimart.ai`、`cdn.apimart.ai`。上传与生成都通过同一内容和容量校验，失败不能假报留存成功。固定 Mock PNG 不代表真实图片质量。

## 环境配置参考

权威来源 [start.ts](../../prototypes/05f/server/start.ts)；本表列名字和安全使用方式，不包含 Key 值。数字必须为非负安全整数。项目不需要真实 `.env` 才能跑测试。

| 配置 | 当前默认／作用 | 本地免费核查 |
| --- | --- | --- |
| VITE_05F_SERVER | `true` 才构建服务前端 | 静态不设；服务用 build:service |
| ENABLE_PAID_PROVIDERS | 不为 true 即关闭 | 明确 false；true 仍被 C02 启动保护拒绝 |
| MOCK_PROVIDERS / NODE_ENV | 显式 true 选 Mock | true/development；Mock＋production或live拒绝 |
| CONTACT_VERIFICATION_REQUIRED | CI 声明保护意图 | 启动保护并不依赖该变量放行；改 false 无法解除代码拒绝 |
| DATA_DIR / PORT / PUBLIC_ORIGIN | `.data` /8787/http://127.0.0.1:8787 | 全新合成目录，origin 精确匹配端口 |
| TRUSTED_PROXY / TRUSTED_PROXY_HOPS | 未配置则直连 | 默认不设；真实拓扑未验 |
| APIMART_API_KEY / DEEPSEEK_API_KEY | 供应商凭据 | 不提供、不打印、不上传 |
| APIMART_IMAGE_MODEL / DEEPSEEK_MODEL | seedream-4-5 / deepseek-flash | 仅记录代码默认，不请求验证 |
| APIMART_TIMEOUT_MS | 60000 | 不为本批调整 |
| APIMART_IMAGE_RESERVE_MICRO_USD / DEEPSEEK_OUTPUT_RESERVE_MICRO_USD | 默认0 | 非真实费率；不凭猜测填充值 |
| APIMART_COST_UNIT | USD 或 unknown | 未明确单位不当作已知真实成本 |
| DAILY_PROVIDER_BUDGET_MICRO_USD / USER_DAILY_BUDGET_MICRO_USD | 非Mock默认0；Mock100000/10000 | 入门显式0/0 |
| MONTHLY_PROVIDER_BUDGET_MICRO_USD / USER_MONTHLY_BUDGET_MICRO_USD | 非Mock默认0；Mock100000/10000 | 入门显式0/0 |
| LIFETIME_PROVIDER_BUDGET_MICRO_USD / USER_LIFETIME_BUDGET_MICRO_USD | 非Mock默认0；Mock100000/10000 | 入门显式0/0 |
| PROVIDER_CONCURRENCY / PROVIDER_REQUESTS_PER_MINUTE | 4 /30 | 合成测试注入受控值 |
| ASSET_OWNER_MAX_BYTES / ASSET_GLOBAL_MAX_BYTES | 500 MiB /5 GiB | 只在合成测试降限演练 |

Mock 默认预算是模拟账本单位，不是真实可消费资金。入门全部设0验证拒绝；成功任务测试用 MockProvider 和合成额度。生产预算／月收入模型须另行批准，不把默认值当商业承诺。

## 离线备份与恢复操作

源码：[backup-cli.ts](../../prototypes/05f/server/backup-cli.ts)、[backup.ts](../../prototypes/05f/server/backup.ts)、[offline.ts](../../prototypes/05f/server/offline.ts)。在 05F 目录执行。默认 dry-run；`--execute`、`--confirm-stopped` 是操作确认，不是批准生产操作的替代。仅用合成数据试跑。不要拷贝运行中的单个 `05f.sqlite` 文件忽略 WAL，也不要将库与资产在不同时间随意拼接。

1. 停止对应服务和 worker，等待 drain、SQLite close；核对进程及 root lease，不能只因端口关了就删锁。
2. 为源数据设置绝对路径变量 `fixture_dir`，为尚不存在的目标设置 `backup_dir`，`source_sha` 填数据对应完整代码 SHA。先 dry-run，再在确认是本轮合成目录时 execute：

```sh
node --experimental-strip-types server/backup-cli.ts backup --source "$fixture_dir" --target "$backup_dir" --source-sha "$source_sha" --dry-run
node --experimental-strip-types server/backup-cli.ts backup --source "$fixture_dir" --target "$backup_dir" --source-sha "$source_sha" --execute --confirm-stopped
```

3. 单独保存命令返回的 manifestSha256 为 `manifest_pin`；不能信任来源不明备份内部自报的 hash。备份包含 database.sqlite、assets/、manifest.json、COMPLETE，严格校验文件类型、大小、schema、表哈希、所有资产哈希和引用。默认总量6 GiB、单文件512 MiB、文件数50000；不是4 GiB，也不等于服务5 GiB容量限制。
4. 验证，再恢复到**不存在**的 `restore_dir`；不会覆盖运行库。原路径重绑定仅改 settings.asset-root 与 assets.path，其他行含会话、unknown成本、额度、任务保持：

```sh
node --experimental-strip-types server/backup-cli.ts verify --source "$backup_dir" --source-sha "$source_sha" --manifest-sha256 "$manifest_pin"
node --experimental-strip-types server/backup-cli.ts restore --source "$backup_dir" --target "$restore_dir" --source-sha "$source_sha" --manifest-sha256 "$manifest_pin" --dry-run
node --experimental-strip-types server/backup-cli.ts restore --source "$backup_dir" --target "$restore_dir" --source-sha "$source_sha" --manifest-sha256 "$manifest_pin" --execute --confirm-stopped --rebind-asset-root
```

5. 对照表数量／哈希、资产、used/reserved、任务状态与账本；再用独立端口和零真实 Key 的 Mock 测试。保留原目录和清单，不启动真实 worker 重发未知任务。自动合成演练的可执行入口见 [测试矩阵](development-and-testing.md)，上述变量是显式操作参数，未赋值不能直接运行。

失败阶段目录不代表完整备份；缺 COMPLETE、pin不符、schema不同、符号链接、额外资产或账本冲突都应停止，不关闭校验强行恢复。`unlock-stale` 默认也是 dry-run，只在证实无相关进程且符合工具判断时另行显式执行；不能通用 `rm` 锁文件。生产加密、异地副本、保留/删除、密钥托管、恢复点目标（RPO）和恢复时间目标（RTO）未验，见台账 B09。

## 故障处理和生产准入

外联／收费启动保护错误是预期拒绝，不能以“修复环境”为名绕过。零预算、图片被拒、存储失败应保留原始安全摘要，避免日志泄露供应商响应或个人数据。无来源的成本记录保持 unknown，先查任务和对账证据。详细症状见 [排障表](troubleshooting-and-handoff.md)。

上线前仍需独立批准认证、支付、真实费率上界、供应商书面商用授权、原生依赖许可、容量与恢复演练、真实代理和限流、公网可达性及中国大陆无 VPN 测试、隐私/备案/AI标识要求。本文只登记待办，不给法律结论，不认为 npm audit=0 即全部安全。

## 静态演示发布决策与运营清单（Issue #45）

[发布决策包](../current/08-static-demo-publishing-options.md)是唯一新增选型入口，费用和供应商事实只在该文附官方出处，不复制成永久报价。Issue43已通过[PR44独立审核](https://github.com/bin0404/marketing-copy-generator/pull/44#pullrequestreview-5654286449)，范围仍是localhost。现阶段继续本地演示；下面是后续工单的准入记录模板，不是执行授权。

| 顺序 | 责任人与需留存证据 | 未满足时 |
| --- | --- | --- |
| 1 选型/主体 | 用户确认共享对象、地区、已有域名/备案和供应商资格；技术人员核对所选产品真实规则能力 | 不开通、不注册账户，不把临时域名当永久地址 |
| 2 费用/运营 | 用户给预算和续费决定，指定告警/停服/证书负责人；记录所有计费项与硬停止能力、账单延迟 | 不绑卡/充值/自动升级；无法保证预算时维持本地 |
| 3 字体/许可 | 用户/Figma批准具体路径；技术人员固定实际文件与许可/hash，做中文、七页排版和动态验收 | 不下载、不修改CSS，不以回退字体截图代替保真 |
| 4 配置/内容审查 | 单独批准的部署工单锁定05F静态五文件；核验环境隔离、无Key/真实数据、无后端/认证支付/生成API | 不上传整库、历史文件、数据库、测试或备份，不使用本地fixture作公网宿主 |
| 5 真实验收 | 获批后记录目标域名/地区/运营商/无VPN、TLS、API拒绝、Host/路径/缓存/CSP、实际回退和原视觉流程 | 未通过就不开放访问；不能凭CI本地结果宣布公网可用 |
| 6 运营告知 | 用户和必要专业顾问确认本地保存/可修改演示会员、隐私/日志、备案/标识与素材许可；视觉变化另审 | 不擅加界面，不把演示登录当访问控制 |
| 7 发布/撤回 | 用户明确批准具体版本与发布动作；责任人保存Commit/tree/产物/规则版本、停止入口与回退证据 | 不自动合并main或旧PR；不自动开始正式服务 |

上线后若另获授权引入任何API、统计/用户上传或真实订单，必须重新审查信任边界、数据处理、成本和权限。独立静态网站通过不代表保留的正式注册/邮箱/支付接口可以公开。当前只用原文档检查器验证文档结构；没有新增可执行生产配置或部署工作流。

## Sites 公开安全现状（Issue #56）

[Issue #56 原生安全头与套餐权益核查](../current/14-sites-native-security-and-cost.md)：没有已验证的静态自定义 HTTP 头入口，H01 不关闭。验证门禁响应不能替代产品 HTML/JS/CSS/404 的响应头证明。保留平台 challenge-platform 脚本/XHR 兼容性分析，禁止直接移植旧 connect-src none 或用宽通配放开所有请求。当前平台/网页均确认仅所有者可见，无权限写入。当前 Pro 包含托管有官方依据；任何购买/超额收费要求停止。

## Issue #58 静态演示边界

[Issue #58 纯静态 Mock 安全专项](../current/15-sites-public-demo-risk-assessment.md)：Mock身份/额度和localStorage不是安全边界，同一浏览器登出不删除合成草稿。公开前必须限制真实资料输入、确认平台权限及剩余头部/挑战风险；本批20项Chromium检查未复现HIGH并不授权公开。局部meta POC仅在localhost，不能当XFO/nosniff或完整CSP替代。平台读取NOT_FOUND仅表示当前不可复核，不能擅自重建、部署或开放访问。

## Issue #60 权限维护边界

[接管核查](../current/16-sites-account-handoff.md)已找到原站；用户手动公开不代表H01修复或新账号编辑授权。新连接器无项目/版本读取能力，个人站点外部邮箱分享仅授予查看。未改安全头、产品、部署或受众。后备方案必须另批且零新增购买。

## Issue #62 最新匿名响应证据

[真实匿名验收](../current/17-sites-anonymous-public-acceptance.md)观察到原站实际HTTP200、有限API GET与审计空POST真实404、无业务API或收费供应商请求。仍缺CSP/XFO/nosniff/Referrer-Policy；平台验证脚本与XHR正常存在，不得以客户端测试拦截器冒充线上安全策略。仅合成Mock适用；新账号编辑权限未解决。

## 求职演示资料使用边界（Issue #64）

现有云笔工坊AI已通过2026-10-27的[Issue62匿名公网功能验收](../current/17-sites-anonymous-public-acceptance.md)，但真站Document缺CSP/XFO/nosniff/Referrer-Policy四项安全头，真实身份/支付/AI未启用。新制作[求职展示说明](../current/18-interview-demo-and-user-guide.md)只能供**合成数据静态Mock**使用，明确禁止访客输入真实客户/经营/密码/API密钥。没有必要以写文档为由再次访问Site设置或启用收费API；页面内help/video依旧没有获得本轮施工授权。用户本人决定暂不操作。
