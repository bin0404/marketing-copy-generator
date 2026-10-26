# 云笔工坊AI｜静态托管规则本地安全演练报告

作者：李斌

授权：[Issue #43](https://github.com/bin0404/marketing-copy-generator/issues/43)。日期2026-10-26（北京时间）。基线PR42精确Commit `e7269303f522f5f96510f12647ee0b423be48852`，tree `4fbab3a01f52c8a2d71017005de9e8efaa70590b`；其[独立审核](https://github.com/bin0404/marketing-copy-generator/pull/42#pullrequestreview-5653271339)只通过本地静态／免费Mock范围。全新隔离克隆，分支 `audit/05f-static-host-policy`，新Draft PR的base为 `audit/05f-static-readiness`。本报告自身最终Commit/tree由PR及精确HEAD的Actions元数据提供，避免自引用；最终交付链接冻结到该SHA。

## 1. 结论与边界

**本机托管规则模拟通过，生产发布仍为NO-GO。** 独立宿主对API／认证／支付等非公开路径明确返回错误，不再回退成功HTML；现有确认式登录、会员开通、固定高级Mock、登出撤权及P02/P03刷新恢复仍正常。宿主与原preview在同一构建、同一回退字体条件下七页像素一致。外链字体保持原样；这不是Google Fonts实际加载保真或大陆三网无VPN通过。

本批只修改测试脚本、CI和文档。`prototypes/05f/`、旧D源码、字体/CSS/Logo/动效、会员规则及正式服务安全接口没有改动。不下载字体，不部署或启动公网监听，不操作真实域名/DNS，不开通认证支付，不调用收费供应商，不合并或修改旧PR/main。新宿主是测试夹具，**不能直接作为生产服务器**。

## 2. 先复现，再验证独立规则

未修改基线脚本时，在新克隆执行原 `static-demo-readiness.mjs`：原13项通过，同时真实测得7个API探针GET=200 `text/html`，字节等于首页，POST=404。它证明preview回退行为，不能当成可用接口。[Vite官方说明](https://vite.dev/guide/static-deploy)明确preview用于本地构建预览，不是生产服务器。

新增 [static-host-fixture.mjs](../../scripts/static-host-fixture.mjs) 使用Node HTTP，仅绑定127.0.0.1随机端口。启动时扫描并读入审核过的五文件，不执行任何服务业务模块，不按请求读磁盘，不代理请求。控制器额外固定比对PR42产物清单hash `75bbbb1e84da162e5425543d764dfa1a4d090eb097bda53124dc01bd69697645`；本轮产物内容不变。目录多文件、符号链接、泄漏检查失败或版本不匹配即拒绝启动。

| 请求 | 原preview实测 | 独立宿主实测／规则 |
| --- | --- | --- |
| `/api/05f/session`、auth/register、auth/login、assets、orders、payments、auth/verify | GET 200 HTML、POST 404 | GET/HEAD 404 text/plain；POST 405；无Set-Cookie |
| `/api`、`/api/05f`、`/auth`、`/payments`、相关子路径和未知路径 | 不以preview作目标规则 | 404、不返回首页、不缓存错误 |
| `/`、`/index.html`及合法hash导航 | 首页 | 200首页；`#/fusion/...`不发送给HTTP，客户端解析；刷新、前后退正常 |
| `/fusion/studio`（没有#） | 可能SPA回退 | 404；当前产品未采用pathname路由，不假造新路由 |
| 穿越、单/双编码、反斜杠、重复斜杠、非法百分号、绝对URL等 | 不作为目标安全保证 | 先审原始request-target，不先normalize/decode；400或404 |
| 隐藏文件、env、源码、备份、会话DB、source map、目录和未知资产 | 不作为目标安全保证 | 精确文件表之外全部404；不回显文件内容或私有路径 |
| 错Host／伪造Forwarded | preview曾测403 | 只接受当前端口的127.0.0.1或localhost；忽略转发头权威性，拒绝其他Host与重复Host |
| 外Origin或cross-site | GET可200，无CORS | 403；无CORS放行；opaque Origin也拒绝 |
| 非GET/HEAD、CONNECT或升级协议 | 不作为目标安全保证 | 405（外Origin先403）；无隧道、WebSocket或业务写入 |

保守规则还拒绝编码query；本产品现有URL不需要编码参数。未来确需pathname或query协议时必须另审，不能直接关闭拒绝规则。公网代理、多源/CDN、压缩、Range、TLS和高并发服务能力不在此fixture承诺范围。

## 3. 响应头、缓存与CSP

候选按实际五文件与React源码设置，测试中没有改HTML、脚本、CSS或使用`bypassCSP`。安全响应头依据[OWASP参考](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)逐项选择，不是照抄可公开部署模板。

| 控制 | 本地配置与实际验收 | 保留限制 |
| --- | --- | --- |
| MIME / nosniff | HTML、JS、CSS、SVG、robots.txt逐个准确类型、字节hash及HEAD无body；nosniff | 仅这五个资产类型 |
| HTML与普通文件 | HTML/favicon/robots为no-cache，ETag相同返回304，旧ETag返回200 | 要求重验证，不是禁止存储；生产缓存层未验 |
| hash JS/CSS | public, max-age=31536000, immutable；内容hash文件名与审核清单绑定 | 未来必须保留版本资产并原子发布HTML；本批无发布 |
| 错误 | no-store，纯文本，非200，不回显请求内容 | CONNECT/upgrade/parser错误关闭连接；非生产抗DDoS能力 |
| 脚本 | script-src self；script-src-attr none；无unsafe-inline/unsafe-eval；实际HTML只有外部同源module | S14真实插入内联脚本被拒绝，不能宣称抵御所有脚本漏洞 |
| 样式 | style-src/elem只self及fonts.googleapis.com；**仅style-src-attr允许unsafe-inline** | 现有React主题、Logo间距、图表宽度及动画延迟使用style属性；不为强化策略改已确认视觉，不放开任意style元素 |
| 字体 | font-src保留fonts.gstatic.com，CSS域保持googleapis | 外链许可不等于网络可达；上游CSS被拦截，本批没有访问字体文件 |
| 图片／媒体 | self、data、blob供现有本地Mock与预览；没有任意HTTPS图片域 | 固定图片hash等于仓库fixture，不代表真实生成 |
| 连接与嵌入 | connect-src none；base/object/frame/frame-ancestors/form/worker/manifest禁止 | S14实际fetch在网络前被CSP拒绝；没有启用真实API |
| 其他 | no-referrer、X-Frame-Options DENY、禁止相机/麦克风/定位/支付、关闭DNS预取、noindex | HSTS不用于本次HTTP回环模拟；真实HTTPS另审 |

所有正常浏览器流程及七页视觉对照均无CSP违规和pageerror。S14专门制造的script-src-elem/connect-src违规另记为预期反例，不混报为正常流程错误。iframe策略有HTTP头断言；没有将其描述为跨站生产攻击全覆盖。原有页面源码中无需要内联style元素的React标签，现有inline style属性保留；七页对照证明本次限制未改变受测截图，不保证所有未测状态或动画时序。

## 4. 凭据隔离字段补正

旧 `credentialEnvironmentPassed:false` 容易误读为检查失败，本轮生成器移除这个新输出字段，改为：

- `credentialsForwarded:false`：实际子进程环境仅包含工具必需白名单名及强制安全开关，未透传凭据变量。
- `credentialIsolationChecked:true`：白名单名、强制开关断言已经执行；任意额外名或服务／收费开关变true会抛错，不能生成成功报告。
- `credentialIsolationScope`：只说明构建子环境，不声称父进程无凭据或HOME/PATH所指文件无秘密。

[检查函数](../../scripts/static-demo-audit-lib.mjs)与[反例测试](../../scripts/static-demo-audit.test.mjs)使用合成污染环境，启动真实Node子进程核对；不是把false改成true。原8项反例保留，新增2项合计10项。本机首次子进程检查发现macOS自动加入`__CF_USER_TEXT_ENCODING`，现仅在childRuntime且Darwin下验证其数字格式；不将它加入父环境透传白名单。修正后10项通过，原失败日志留本机。CI再以合成APIMART/DEEPSEEK/VITE_SECRET污染控制器环境，检查最终产物与隔离标志。

旧 `docs/current/evidence/issue41/`原始JSON不重写，仍表示当时测试及字段语义；本轮CI另出精确新HEAD/tree清单。产品API协议和正式认证/支付方案不变。

## 5. 字体事实与未来两种方案

只读原 [index.css](../../prototypes/05f/src/index.css)与Google Fonts官方GitHub的METADATA.pb/OFL.txt。八家族都标OFL，许可证文本为SIL OFL 1.1；[文本来源、blob SHA及上游source commit清单](evidence/issue43/font-license-inventory.json)可复查。没有下载、打包或上传任何ttf/woff；source commit是元数据指向的上游版本，**不等于当前CSS服务实际返回的字体版本**。本项目Google Fonts URL未固定字体二进制版本，实际文件版本未知。

| 家族 | 原CSS要求 | 官方文本来源 |
| --- | --- | --- |
| Noto Sans SC | 300/400/500/700 | [元数据](https://github.com/google/fonts/blob/main/ofl/notosanssc/METADATA.pb)、[许可](https://github.com/google/fonts/blob/main/ofl/notosanssc/OFL.txt) |
| Noto Serif SC | 400/600/700/900 | [元数据](https://github.com/google/fonts/blob/main/ofl/notoserifsc/METADATA.pb)、[许可](https://github.com/google/fonts/blob/main/ofl/notoserifsc/OFL.txt) |
| ZCOOL XiaoWei | 默认regular | [元数据](https://github.com/google/fonts/blob/main/ofl/zcoolxiaowei/METADATA.pb)、[许可](https://github.com/google/fonts/blob/main/ofl/zcoolxiaowei/OFL.txt) |
| Bodoni Moda | normal/italic，opsz 6–96，wght 400–800 | [元数据](https://github.com/google/fonts/blob/main/ofl/bodonimoda/METADATA.pb)、[许可](https://github.com/google/fonts/blob/main/ofl/bodonimoda/OFL.txt) |
| JetBrains Mono | 400/500/700 | [元数据](https://github.com/google/fonts/blob/main/ofl/jetbrainsmono/METADATA.pb)、[许可](https://github.com/google/fonts/blob/main/ofl/jetbrainsmono/OFL.txt) |
| Doto | 600/800 | [元数据](https://github.com/google/fonts/blob/main/ofl/doto/METADATA.pb)、[许可](https://github.com/google/fonts/blob/main/ofl/doto/OFL.txt) |
| Manrope | 400/500/600/700 | [元数据](https://github.com/google/fonts/blob/main/ofl/manrope/METADATA.pb)、[许可](https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt) |
| Unbounded | 400/600/800 | [元数据](https://github.com/google/fonts/blob/main/ofl/unbounded/METADATA.pb)、[许可](https://github.com/google/fonts/blob/main/ofl/unbounded/OFL.txt) |

OFL文本给出附条件的使用/嵌入/再分发许可：须保留版权及许可、不得单独售卖字体，修改版及Reserved Font Name另有约束。Noto Sans许可明确保留名Source；Noto Serif、Manrope元数据与许可文件的版权行年份／主体存在差异，本轮原样记录，不擅自统一；未来必须绑定实际获取的资产和随附许可。这里只记录文本条件，不宣称整个项目商用合规已通过。

两种未来选择，均需单独授权：

1. **同字体自托管**：获用户/Figma批准后，固定实际文件/版本/字重/轴/字符子集/hash及许可，保留上游署名，再评估中文体积、分片、MIME、缓存、CSP与加载性能；逐页对照字形、换行、Logo和动效。当前未获取文件，不能报体积或保证零视觉变化。
2. **继续Google Fonts外链**：用户接受外部依赖及版本漂移风险后，在获准真实环境做移动/联通/电信无VPN、冷热缓存、加载失败与字体保真验收。当前只拦截googleapis；gstatic未实际请求。功能可回退、七页两侧相同回退像素一致，都不能代替该验收。

没有提出自动换字体、自动下载或域名采购；Google文档检索和GitHub文本读取属于资料查证，不是对实际演示目标的公网可达性探测。

## 6. 测试、CI与证据等级

固定Node24.22.0、pnpm10.34.7、Playwright1.64.1。依赖安装冻结锁文件且忽略安装脚本。构建与HTTP测试进程使用既有Node回环网络保护；浏览器只放行当前回环origin，拦截外部请求与WebSocket，禁止Service Worker。未配置Key，合成图片和账号用于测试。资料查证／工具安装与应用运行网络不同，不宣称整个OS抓包证明。

| 项目 | 本机结果与范围 | GitHub证据 |
| --- | --- | --- |
| 原配置前端/服务TypeScript、静态production构建 | PASS；五文件和PR42 hash完全一致 | 扩展原静态CI再跑 |
| 原8反例＋新2环境检查 | 10 PASS；初次macOS元数据测试失败已修正 | 同一脚本，CI合成污染环境再验 |
| 原preview静态浏览器 | 13 PASS；保留7条GET200 HTML反例 | static-readiness/safe-artifact |
| 独立宿主HTTP | 9组PASS；119条常规请求记录，另有重复Host/CONNECT/upgrade三条raw TCP请求与坏目录夹具 | static-host/safe-artifact/http-policy.json |
| 独立宿主浏览器 | 14 PASS；前13复用原业务流程，S11/12按宿主契约断言；S14实际CSP反例 | summary、api-before-after、font-observation及合成PNG |
| 新宿主七页对照 | 7组零像素差异；相同dist/OS/回退字体、固定时钟随机及测试冻结动画 | host-visual.json及14个PNG；不证明在线字体或动画时序 |
| 原37业务／19恢复／7安全 | 本轮重跑PASS，37项0暂缓；U07/U11/U26保持 | static-regression日志 |
| 原C12 | 本轮97+8+8=113 PASS；复制43；原7对视觉PASS，脚本未改 | ci-e2e/safe-artifact |
| 根D 14／类型／构建／审计 | 本机不重复根套件，由本PR原Frontend CI执行 | 最终PR绑定真实run和head／merge-tree，不拿旧绿灯替代 |
| 文档 | 本轮执行原检查器；原247为PR42历史计数，新计数随链接增长，以JSON为准 | Developer handbook及静态CI的文档JSON |
| 服务156/C07完整CLI备份 | 本轮未重跑；服务、安全和备份子树逐字节不变 | 准确复用[PR38原CI](https://github.com/bin0404/marketing-copy-generator/actions/runs/40309427406)，head `dd8b2131855cf24df95bdae286c5b7f5662c36ac`、tree `6a27b4b3da4eb6eef0eac8717fd1b9c33b386cb4`；不是本轮执行 |

实际运行顺序：先基线preview复现；改测试后执行隔离断言、preview13、独立HTTP/浏览器/像素；原类型和37/19/7/C12完成。本机部分独立回归并行运行，静态测试不向其他本地端口发送请求；CI按preview→独立宿主→C12串行，进一步区别无服务的静态阶段与C12的合成服务夹具。

[静态工作流](../../.github/workflows/static-demo-readiness.yml)沿用精确PR head、contents:read、无checkout凭据、固定工具和7天产物保留；新增host路径触发和步骤，上传仅safe-artifact及原测试名日志，不上传私有构建日志、数据库、会话／Cookie、真实Key或请求体。原05F/浏览器工作流产品路径未变可不触发，原C12已由静态CI重新执行。最终PR说明及交付附实际run、artifact、HEAD/tree和成功／失败；本报告不提前把未完成CI写成通过。

## 7. 标准化后续发布核查清单

- 已做：精确基线、隔离克隆、产品字节保护、5文件清单、多信号泄漏检查、污染环境断言、API明确拒绝、Host/Method/路径、MIME/缓存/CSP、本地Mock与存储、免费CI及手册同步。
- 未做且仍阻断公开发布：真实宿主/域名/HTTPS与HSTS、CDN/代理规范化与缓存失效、原子更新和旧hash资产保留、浏览器兼容/移动端范围、真实Google字体及许可匹配、大陆三网无VPN、运维监控/回滚责任、相关隐私/备案/AI标识验收。
- 正式认证、邮箱、支付及收费供应商持续延期／未授权；保留源码和原方案，不因静态演示通过而启用。
- 将来只有用户单独批准后，才选择宿主和执行真实上线验收；不能将本地fixture复制到公网后声称已经完成生产审查。

## 8. 变更、保护、缺口与回退

新增4个static-host脚本；局部修改4个static-demo脚本及原静态CI；同步现行索引、固定交付规范、手册入口/命令/安全、CHANGELOG、BACKLOG B12/B16、D12/D14审核状态、D15新决策与开发历史。基线非docs文件中除上述5个获准测试文件外，其余265个逐字节一致，见[文件hash清单](evidence/issue43/protected-files.json)。架构与业务API文档无需变更：产品模块、接口、schema、账户权限和正式认证支付方案都没变。旧Issue41报告与原始JSON留存，不用新字段重写当时历史。

历史29个工作区、119个验收文件、2个依赖链接及独立复现原样保护；25个原远端分支和20个既有Draft PR开工复核无异常，交付前再核对。详细路径/私人历史快照只留本机，GitHub无法独立扫描Mac旧目录；若审查这一保护声明才另给小型脱敏包，不要求完整ZIP。其余当前代码、测试名、合成截图、文件hash和真实CI均可经GitHub取得。无Git邮箱配置，本次仅用`bin@localhost`占位，author/committer均李斌，不改原历史。

回退以新增revert本批提交移除测试/CI/文档差异；无数据库迁移、无生产状态需要恢复。不reset/stash/clean旧工作区、不强推或改旧PR。完成新堆叠Draft PR后停止，等待ChatGPT独立审核；不自行开始部署或下一阶段。
