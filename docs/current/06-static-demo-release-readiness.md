# 云笔工坊AI｜纯静态演示发布前本地准入报告

作者：李斌

授权：[Issue #41](https://github.com/bin0404/marketing-copy-generator/issues/41)。核查日期2026-10-26（北京时间）。基线为已审核PR #40 Commit `88e29b86fa3f1659da78243843c496b53e0886a1`、tree `f2f5dee70d50516ff27240a9d55337b1a0899610`。新隔离克隆、分支 `audit/05f-static-readiness`，堆叠base `docs/05f-developer-handbook`。

## 1. 结论及停止线

**原型静态候选的本地免费安全检查通过；尚不能判定具备公开发布条件。** 实际静态包不启动真实认证、支付、数据库、邮件或供应商服务；确认式演示登录／会员开通、高级固定Mock、数据恢复正常。Google Fonts仍为外部视觉依赖，阻断后功能可操作，不代表已确认字体视觉一致。真实中国大陆移动、联通、电信无VPN访问、线上Host/缓存/HTTPS策略及合规没有验证。

本批没有改业务逻辑、TSX、CSS、字体、Logo、动画、会员价额、平台名单、认证支付方案或原CI。只新增测试脚本／独立工作流，更新文档。没有部署、域名/DNS操作、购买资源、真实收费调用、远端合并或旧PR改动；服务端Mock仍不准对外。后续部署、字体方案或产品补修均须另行批准。

## 2. 构建与防泄漏证据

执行 [static-demo-readiness.mjs](../../scripts/static-demo-readiness.mjs)，控制器从白名单构造子进程环境，只传运行工具必要变量；明确 `VITE_05F_SERVER=false`、`ENABLE_PAID_PROVIDERS=false`、`CONTACT_VERIFICATION_REQUIRED=true`，不把真实Key传给构建器。根/05F存在`.env*`即停止，避免Vite加载被忽略的本地配置；Figma公共URL、任意VITE变量、代理和NODE_OPTIONS均不继承。构建用原始配置的production模式，非缓存development模式，未改配置绕过检查。

依赖安装用Node24.22.0、pnpm10.34.7、冻结锁文件和`--ignore-scripts`；安装依赖和浏览器所需的公开下载与应用运行网络分开记录。构建子进程加载现有Node回环网络保护；浏览器创建独立干净上下文、禁止Service Worker、拦截所有非当前回环origin请求，并阻断WebSocket。测试流量不访问用户生产域名；这不是整个操作系统抓包或任意浏览器后台通信的证明。

[实际构建清单](evidence/issue41/build-inventory.json)记录5个文件、字节数和SHA-256；清单内容SHA-256为 `75bbbb1e84da162e5425543d764dfa1a4d090eb097bda53124dc01bd69697645`（对检查器JSON序列化的files数组计算）。对应产品源码为本轮精确基线，本机运行时新增测试尚未提交；最终CI会以新PR精确HEAD重新构建并记录独立清单，不拿本机旧HEAD字段当最终交付SHA。

| 产物 | 字节数 | 来源／意义 |
| --- | --- | --- |
| assets/index-BJ6gZZSG.css | 226374 | 原样式与Google Fonts import；未替换字体 |
| assets/index-CiQu_S2Y.js | 977801 | 原型React逻辑及本地Mock，非服务端可执行入口 |
| favicon.svg | 3235 | 原public资产 |
| index.html | 949 | 原HTML经原Figma插件处理 |
| robots.txt | 26 | 原Vite插件根据index=false生成；不是访问控制 |

文件白名单拒绝env、数据库、日志、map和未审文件；同时检查SQLite文件头、私钥格式、常见供应商/GitHub/AWS令牌形状、JWT、敏感赋值、会话cookie值、个人绝对路径、sourceMappingURL和真实供应商URL。再结合环境来源、`.figma/make/site.json`未配置analytics、实际域名表和浏览器请求验证，不能因“没有某个字符串”就宣布绝对无秘密。任何签名扫描都有漏检边界；程序变量名如CSRF/API路径不是凭据，不能混为泄漏。JS没有对应可运行后端；MockProvider的类型导入在构建中去除，固定PNG是有意前端资产。

新增8个合成反例验证门禁会拒绝凭据注入、env/SQLite、个人路径/source map、令牌/cookie、私钥/秘密赋值、真实供应商地址，并区分字体URL/命名空间/固定data图片。没有使用真实秘密“测试”。详情见 [检查器](../../scripts/static-demo-audit-lib.mjs)与[反例](../../scripts/static-demo-audit.test.mjs)。

另用原C12编排器独立生成一份原型dist，与新静态候选5个文件逐字节一致；本机已通过，CI再次执行`diff -r`。它证明相同源码两次构建一致，不证明外部字体在线加载与阻断时视觉相同。

## 3. 外部资源地图与字体风险

源码与构建清单共同核对；运行时日志只保留域名、请求类型、次数，没有原始请求体、cookie或个人信息。[网络安全摘要](evidence/issue41/summary.json)、[字体观察](evidence/issue41/font-observation.json)。本机13项场景中14次外部样式请求全部在路由拦截层拒绝，实际观察的外部域仅fonts.googleapis.com；不同浏览器缓存导致次数可变化，门禁核对的是域名集合和零放行。

| 域／引用 | 来源／类别 | 本次运行观察／结论 |
| --- | --- | --- |
| fonts.googleapis.com | [src/index.css第2行](../../prototypes/05f/src/index.css)及生成CSS，直接加载字体样式 | 已观察并阻断；当前确认字体的联网依赖，功能可回退但视觉未证明一致 |
| fonts.gstatic.com | Issue41要求核查的Google字体文件潜在次级域 | 本次上游样式被阻断，未拿到真实CSS/font响应，未观察或请求该域；不能虚构完整实际字体URL清单 |
| mock.invalid | 编译进JS的MockProvider占位输出 | P05 UI换为本地固定PNG，实际未发网络请求；不是可用CDN |
| react.dev | React运行时错误说明地址 | 构建文本引用，正常流程未请求 |
| www.w3.org | SVG/XML命名空间，包括data图 | 标识符，非观察到的外联请求 |
| googletagmanager.com | 原Vite插件具备可选analytics代码 | 当前site配置未启用，产物HTML没有注入；未请求，不等于未来任意配置安全 |
| api.apimart.ai／api.deepseek.com | 服务端适配器源码 | 非本候选的供应商运行入口；包内未检出实际endpoint，浏览器无供应商请求 |

原字体import声明8个家族：Noto Sans SC、Noto Serif SC、ZCOOL XiaoWei、Bodoni Moda、JetBrains Mono、Doto、Manrope、Unbounded，并设置display=swap。本机读取body CSS声明为Noto Sans SC、PingFang SC、Hiragino Sans GB、Microsoft YaHei、system-ui、sans-serif；**computed font-family只是声明，不能证明实际字形来自Noto**。Google官方说明字体通过外部样式表接入，并建议回退字体；[接入文档](https://developers.google.com/fonts/docs/getting_started)不提供本项目大陆三网可达证据。没有下载或分发字体文件，也未根据许可证的一般说法自行认定具体资产商用授权。

后续最小选择，均未实施：

1. 获批后确认相同字体的具体文件/版本/字重/授权，评估自托管，并由Figma／用户验收字形、布局与动效不变；不得先下载打包再补审批。
2. 若不能保留相同字体，交Figma提出替代并由用户确认；这会影响已批准视觉，不由Codex直接换字体。
3. 若保留外链，需用户接受依赖风险，并在获准目标环境做大陆三网、无VPN、缓存冷热与失败状态验证；本地阻断测试不满足这一验收。

## 4. 原始静态包浏览器验收

[static-demo-browser.mjs](../../scripts/static-demo-browser.mjs)加载实际dist，没有向页面注入业务桥或改产品模块。以下13项本机通过，完整结果在[summary.json](evidence/issue41/summary.json)，合成截图由新CI产物提供。

| ID | 实测对象 | 结果 |
| --- | --- | --- |
| S01 | 旧P01、Studio、P02–P05、Plans七路由，刷新、前进后退 | PASS；各路由截图，字体外链阻断 |
| S02 | 登录先导航，确认前guest；可留空；填写的合成账号密码不保存/发送 | PASS；确认后free，输入从浏览器存储中不存在 |
| S03 | 专业版/商家版先选后确认；年付329/899保持 | PASS；选择本身不升档 |
| S04 | 高级Mock图像 | PASS；字节SHA-256 `7c87944e68e3cce3289ea140b0f0e66235ad9deeea72bd5ff955983fa1262f1c`等于仓库mock.png，不是真实生图 |
| S05 | 文案、营销方案高级Mock | PASS；显示固定模拟结果和非真实效果说明 |
| S06 | 登出恢复guest并撤销高级操作 | PASS；拒绝生成，不出现交付结果框 |
| S07 | P02实际录入、刷新、新标签／全新浏览器上下文 | PASS；同origin同上下文恢复，新独立上下文不继承 |
| S08 | P03新品牌实际创建、刷新、新标签 | PASS；档案一致，P01修订引用另由原C12恢复套件验证 |
| S09 | 测试上下文禁用Web Locks | PASS；拒绝保存、对话框保留、未写快照 |
| S10 | 测试上下文注入存储拒写 | PASS；保留原快照和输入，显示失败，不假报成功 |
| S11 | 7个看似API的路径GET/POST | PASS；GET=200 text/html且与index字节一致，POST=404，无Set-Cookie，不算注册/上传/支付成功 |
| S12 | Host、Origin、ETag/缓存、Service Worker | PASS；详见下一段，均是回环预览配置 |
| S13 | 外部字体受阻和整段流程网络 | PASS；浏览器API请求0、秘密输入发送0、外网放行0、WebSocket0、pageerror0 |

API探测覆盖session、auth/register、auth/login、assets、orders、payments、auth/verify；是测试工具主动向回环静态预览发送探针，与UI自身0 API请求分别统计。不把200 HTML误作后端JSON成功，也不因返回404就宣称将来同origin真实API安全。

本地preview绑定127.0.0.1；伪Host synthetic.invalid返回403。跨Origin GET首页返回200，但无Access-Control-Allow-Origin、无会话cookie；静态HTML不需要认证，这并不是正式认证隔离的生产验证。index和JS Cache-Control均no-cache，ETag重验证304；未注册Service Worker，CacheStorage为空。不同origin/端口的localStorage彼此独立，同origin原型业务数据是本机演示共享数据，不是正式账户隔离/跨设备同步。未来正式静态origin、HTTPS/CSP、API路径明确拒绝、HTML与哈希资产的缓存策略须独立评审；不把Vite preview直接当生产服务器。[Vite官方说明](https://vite.dev/guide/static-deploy)将preview定位为本地构建预览。

## 5. 回归与CI证据分层

| 检查 | 本轮本机 | 新CI／证据来源 |
| --- | --- | --- |
| 原始前端/服务TypeScript | PASS，未改tsconfig | 新静态CI两项运行 |
| production原型构建 | PASS，5文件；两次独立构建相同 | 新CI重建、清单/hash与比较步骤 |
| 37业务／19本地恢复／7 CI安全 | 本轮重跑均PASS；U07/U11/U26保持关闭 | 新CI执行原脚本，原始测试名日志白名单上传 |
| 新检查器8反例＋静态13浏览器 | 本轮PASS | 新CI执行；只上传安全JSON和合成PNG |
| C12原编排器 | 本轮重跑97+8+8=113、43复制、7对静态对比通过 | 新CI再次运行，未修改原脚本；包含隔离服务Mock夹具，不与“静态候选无数据库”混说 |
| 服务156及C07完整CLI套件 | 本轮未额外重跑，服务/安全/备份与旧测试字节未变 | 复用[PR38原05F CI](https://github.com/bin0404/marketing-copy-generator/actions/runs/40309427406)，head dd8b2131855cf24df95bdae286c5b7f5662c36ac；不是本批新结果 |
| 文档检查 | 新增链接后本轮重跑；实际计数见输出 | PR40原224为历史，[本轮Developer handbook](../../.github/workflows/developer-docs.yml)和新门禁输出当前JSON |
| 根D 14／类型／构建／审计 | 未本机重复 | 原[Frontend CI](../../.github/workflows/ci.yml)会对本PR运行；最终交付绑定精确head |

本机C12安全摘要：[c12-local-summary.json](evidence/issue41/c12-local-summary.json)。本轮有新截图但字体全部受阻；7对比较的基线与证据范围沿用原C12，不据此保证完整动画或Google字体在线视觉。静态构建脚本、局部故障注入和C12桥接夹具是测试代码，产品文件没改。

新 [05F Static Demo Readiness](../../.github/workflows/static-demo-readiness.yml)检出精确PR head，上传`05f-static-readiness-safe`，保留7天。包中包括static-readiness/safe-artifact、static-regression原始测试日志和ci-e2e/safe-artifact；排除private-dist、私密日志、Cookie、数据库和原始HTTP记录。原来的05F/浏览器工作流因产品路径未变可能不触发；本轮新门禁明确执行上述受影响范围，不伪称原工作流运行。最终PR说明给出实际run、HEAD/tree与artifact链接；本报告不预写尚未结束的CI为成功。

## 6. 差异、保护、缺口与回退

新增4个scripts/static-demo-*.mjs和1个CI工作流；更新现行索引、开发者手册相关页并新增本报告及小型安全摘要。本机没有已配置Git邮箱，本次author/committer均为李斌，按用户规则仅本次使用`bin@localhost`，不改历史署名。265个基线非docs已跟踪文件逐字节不变，包括业务/视觉/服务代码、原CI和原文档检查器：[完整SHA-256清单](evidence/issue41/protected-files.json)。当前开发历史新增PR40精确SHA及Issue41未发布记录，CHANGELOG只记Unreleased，BACKLOG B12/B16同步风险，DECISIONS追加D14。架构/API不改：本批无接口、schema、路由或业务字段变化；快速开始原命令仍有效，新门禁运行方法已放开发测试/安全章节。

历史28个工作区、119个验收文件、2个软链接和单独复现worktree均按开工快照核对保护；24个原远端head、19个旧Draft PR须在推送后再核对。详细本地路径和原件不上传GitHub，独立审阅者无法凭本报告扫描Mac历史文件。需要审查这一保护声明时再提供小型脱敏证据；不要求完整ZIP。本轮完整本机归档可留存，GitHub证据足以审当前差异和CI。

公开运行不是本轮批准事项。未验证清单：真实大陆三网无VPN与移动端覆盖、实际在线字体及授权、正式认证/支付/收费供应商、生产网络/缓存/CSP、生产数据/备份与合规。原型静态Mock不能替代任何一项。若后续发现产品代码安全缺口，只给ChatGPT补修建议，不在本批越界修改。

回退本批新增提交即可移除测试门禁及文档变更，不涉及数据schema恢复；使用新revert提交，不reset、强推或修改旧PR。完成单个堆叠Draft PR、真实CI证据和最终SHA/tree交付后停止，等待ChatGPT独立审核。
