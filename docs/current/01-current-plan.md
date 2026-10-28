# 云笔工坊AI｜现行制作方案、决策与未来迭代索引

作者：李斌

**最新状态（Issue #54）**：用户授权改用Sites，不再继续Netlify/Render。现有Mock已真实部署为私有第1版；公开验收安全头缺失，已收回公开。详见[现行Sites实操报告](13-chatgpt-sites-deployment-audit.md)。下文旧阶段“未授权托管”保留历史语境，不否定本次明确授权。

最新决策研究：[Issue #45 静态发布与字体方案](08-static-demo-publishing-options.md)，只研究、不上线。Issue43的[localhost规则](07-static-host-policy-readiness.md)已通过[PR44独立审核](https://github.com/bin0404/marketing-copy-generator/pull/44#pullrequestreview-5654286449)；与PR40/42一样仍未合并、未发布。未批准真实托管、字体变更或后端开通。

开发与维护入口：[开发者手册](../developer/README.md)（Issue #39，基于 PR #38；不改写本文件原有历史基线）。

核查日期：2026-10-26（北京时间）

事实基线：[PR #32](https://github.com/bin0404/marketing-copy-generator/pull/32)，完整 SHA `3709a98790138f6225e97509f34b3ba143461d8b`，tree `11cddf08f43b39fdd23b1915a7436db5a48a496f`。本文件新增于 [Issue #33](https://github.com/bin0404/marketing-copy-generator/issues/33) 的独立文档分支；不是新的功能开发、价格调整、视觉设计、合并或上线授权。

## 1. 当前结论与阅读规则

云笔工坊AI当前是保留正式服务接口的 **05F/V15 演示版本与免费 Mock 技术验证版本**。五页面及已确认视觉保留；可以明确确认演示登录、在会员方案页确认模拟开通并实际操作免费高级 Mock。正式认证、邮箱验证、支付和真实模型调用继续延期。技术主链尚未合并到 main，不能把 main 根目录的旧 D 款当作05F正式入口。

状态使用以下含义，不能互相替代：

| 标记 | 含义 |
| --- | --- |
| 已确认 | 用户决定或最新授权明确；并不保证代码已完成 |
| 已实现／Mock已验 | 精确源码有实现；注明原型、服务夹具或浏览器 Mock 范围及原始证据 |
| 部分实现 | 有入口、接口或局部逻辑，但缺少正式链路／特定格式／真实效果 |
| 延期 | 保留源代码、接口契约和历史文档；本版不启用、不自动补做 |
| 待决定／未验证 | 没有足够批准或证据；不得推断为同意、完整实现或上线可用 |

优先级为用户最新明确决定及 [Issue #33](https://github.com/bin0404/marketing-copy-generator/issues/33) → [Issue #25](https://github.com/bin0404/marketing-copy-generator/issues/25) 的确认流程 → [Issue #22](https://github.com/bin0404/marketing-copy-generator/issues/22) 的认证延期 → 已审核精确代码与测试 → 旧规划。较新的源码只能证明实现事实，不能把历史平台分歧自动变成产品批准。旧文本原样保存，本索引说明覆盖关系。

## 2. 已确认的产品与视觉决定

- 正式名称为 **云笔工坊AI**；“营销文案生成器”是历史工作名称。M01–M10仍是功能分类，P01–P05仍是五个主要业务页面。
- 05F来源为05「潮汐字场」主体＋08中央信笺轨道布局＋06 Logo／起笔按钮，包含V15 Studio与Plans。本轮不重新打开Figma验稿，不推断Figma线上文件已与GitHub实时同步。来源见 [PR #5 最新覆盖说明](https://github.com/bin0404/marketing-copy-generator/blob/c8489f8323969b7d07f9eed5ba594b78cebcc375/docs/V2.0/05_%E8%87%AA%E7%94%B1%E5%88%9B%E6%84%8F%E5%8A%A8%E6%95%88%E4%B8%8EFigma-Codex%E5%88%86%E5%B7%A5%E8%A7%84%E8%8C%83.md)、[PR #15](https://github.com/bin0404/marketing-copy-generator/pull/15)、[PR #17](https://github.com/bin0404/marketing-copy-generator/pull/17)。
- 已确认的Logo、字体、颜色、布局、CSS、声音与动效保持不变。历史“约束稿＋自由稿九候选”“固定D款三栏”“重新制作五页高保真”不能成为再次施工指令。
- 未来确需新Figma任务时遵守自由稿：浅色或亮色背景；完整主页面和实际动效；其他副页只无配色布局；用户自己选模型和思考档位。此规则不授权重做已批准的五页面，不自动要求新增动物、固定动效数量或关键帧。
- 文字供应商方向为DeepSeek，图片为APIMart。旧腾讯混元／CogView方案不恢复；适配器中模型默认值不等于正式价格、效果和商业授权冻结。

## 3. 页面与实际入口

以下是现有哈希路由，不是新设计。以 [router.ts](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/src/app/router.ts) 为准；主页面编号与辅助路由分开。

| 页面 | 现有路由／操作 | 当前能力与边界 |
| --- | --- | --- |
| P01 创作工作台 | `#/fusion/studio`；旧工作台 `#/fusion` | V15完整输入、0–9图、平台版本、结果与复制；原型走浏览器Mock，服务构建走服务会话权限 |
| P02 营销分析 | `#/fusion/analytics` | 数据、销售日历M03.2、趋势及营销方案；日历不是第六页，也不是自动发布排期 |
| P03 品牌中心 | `#/fusion/brand` | 品牌档案、修订、明确关联到P01；上传／学习演示不等于真实AI风格学习已验收 |
| P04 作品库 | `#/fusion/library` | 收藏、暂存、编辑恢复、追加版本及导出入口；按运行模式区分本地存储与服务端保存 |
| P05 我的账户 | `#/fusion/account`，`/plan`、`/prefs`、`/help`子路由 | 账户显示、演示操作、免费Mock卡片、设置与帮助 |
| 辅助登录页 | `#/fusion/login` | 允许账号密码留空；必须点击“进入演示”才切换；输入不读取、不保存、不提交 |
| 辅助会员方案页 | `#/fusion/plans` | 现有四档灰度线框；月／年展示，选档后明确“确认模拟开通” |
| 独立动效实验室 | `#/fusion/motion` | 保留原实验成果；不因存在该路由就称D1–D4已全部集成正式页面 |

当前账户主操作仍为“登录”“登出”“付费”。登录和付费按钮先导航，不能直接切换；登录页／Plans页内的确认是同一流程步骤。登出立即恢复演示访客并撤销高级Mock，不能声称同时注销真实HTTP会话。源码证据：[演示导航](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/src/candidates/c05f/DemoControls05F.tsx)、[独立登录页](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/src/candidates/c05f/DemoLogin05F.tsx)、[已审核交互及入口说明](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/docs/issue25-demo-flow.md)。

## 4. 四档价格、权益与计量

价格与额度已确认，不再作为新提案讨论；以下是产品开发基线，**不是正在收款的服务承诺**。依据 [PR #8](https://github.com/bin0404/marketing-copy-generator/pull/8) 顶部最新批准、[Issue #33](https://github.com/bin0404/marketing-copy-generator/issues/33) 和 [唯一服务权益策略](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/server/policy.ts)。

| 档位 | 月付／年付 | 文案 | 图片 | 营销方案 | 品牌档案容量 |
| --- | --- | --- | --- | --- | --- |
| 访客 | 免费 | 每北京时间自然日2份 | 0 | 0 | 0个 |
| 注册免费（当前为演示身份） | 免费 | 每自然月30份 | 0 | 0 | 1个 |
| 个人专业 | ¥39／月；¥329／年 | 每自然月300份 | 每自然月25张 | 每自然月12份 | 3个 |
| 商家进阶 | ¥99／月；¥899／年 | 每自然月1000份 | 每自然月60张 | 每自然月40份 | 10个 |

- 自然日／自然月按北京时间处理；年付显示不等于一次发放全年额度。`brands`在现代码是档案数量容量上限，不是每月新增品牌次数，见 [品牌数量校验](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/server/resources.ts)。不借本次文档改变已有规则。
- 文案按成功交付的份数，图片按张，方案按份；平台×版本用于预估。查看、复制、普通编辑、保存和导出不作为模型生成扣量。服务端预占、结算与供应商费用账本分开；失败不交付不等于供应商没有成本。
- count=0不调用图片供应商、不扣图片额度。其他数量、批次拆分、幂等与部分失败按现有服务测试验证；不发真实请求验证。
- 月／年切换仅改变展示。当前确认模拟开通不会创建订单、支付回调、扣款或真实会员权限；退款、续费、发票、订阅取消、首期及到期的正式收费条款须另批。
- 本地演示用量可刷新保存，不能作为防篡改的正式计费账本。同一浏览器演示会员档位共用月用量，切档不清零。见 [演示用量实现](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/src/shared/demoExecution05f.ts)。

## 5. 三种能力层次必须分开

| 层次 | 身份／存储／生成事实 | 不能宣称 |
| --- | --- | --- |
| 浏览器原型／演示 | 独立本地演示身份；Studio、旧工作台、P02按原型路径操作；P05卡片实际返回免费Mock文案、固定图片、方案 | 真实登录、真实AI效果、云存储、跨设备身份、付费成功 |
| 服务构建＋隔离免费Mock | `/api/05f`、会话／CSRF／owner校验、SQLite/WAL、资产、账本、任务、服务夹具；Studio等按服务会话处理 | 演示会员自动提升服务器tier；正式联系人已验证；已部署公网 |
| 将来正式服务 | 当前延期；需身份、支付、供应商、容量、合规与部署批准 | 当前可通过配置开关直接获得上线许可 |

服务构建中高级演示的明确入口是 **P05 `#/fusion/account/plan` 的“试用（免费 Mock）”卡片**，仍在浏览器执行；不是新增服务端提权沙箱。正式业务API不信任localStorage中的tier。未来认证代码／数据库结构／合同保留；`http.ts`仍有真实形式的注册登录路由，不因UI收起而消失。支付成功路由、订单和支付SDK并未实现，不能把“保留支付接口方案”写成已有可用支付后端。证据：[HTTP路由](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/server/http.ts)、[运行模式和服务状态](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/src/shared/service05f.ts)、[收费供应商启动拒绝](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/server/abuse.ts)。

## 6. M01–M10现行实现与缺口

本表保留模块需求，不用旧草案把所有条目一概标成已完成。原始模块来源为 [PR #5 模块清单](https://github.com/bin0404/marketing-copy-generator/blob/c8489f8323969b7d07f9eed5ba594b78cebcc375/docs/V2.0/01_%E5%8A%9F%E8%83%BD%E6%A8%A1%E5%9D%97%E4%B8%8E%E5%88%B6%E4%BD%9C%E6%96%B9%E6%A1%88.md)；实现范围以本表与所引代码为准。

| 模块 | 已确认／已实现与Mock验证 | 尚未完成、延期或未验证 |
| --- | --- | --- |
| M01 创作需求与素材 | 完整平级字段、数字／列表校验、参考资产、品牌版本／营销摘要选择、跨账户清理、0–9图；统一输入与冲突拒绝 | 真实模型对复杂自然语言的语义冲突和效果尚未验收，不把格式校验当事实真实性证明 |
| M02 品牌风格 | 档案、修订、明确关联、服务owner与数量校验、已有模拟材料 | 真正从所有上传格式提炼语气、真实AI学习质量／授权素材范围未完整验收 |
| M03 营销数据与方案 | 手工与CSV、确定性统计、筛选、M03.2销售日历、图表、摘要关联及过期判断、Mock方案 | Excel扩展名入口使用样例CSV，未真实解析XLS/XLSX；正式经营口径、多币种等旧目标不能视为全部实现 |
| M04 文案创作与编辑 | 任务预估、生成、结果投影／编辑／保存／复制、平台版本、免费Mock与HTTP适配测试 | 真实DeepSeek输出质量、极短字数、全部事实准确性及真实成本上界未验 |
| M05 图片 | 0–9图、0图0调用、APIMart适配和任务拆分Mock、受控参考资产、PNG/JPEG完整解码、保存／容量 | 固定Mock图片不是真实生图；原图保真、任意目标尺寸实际裁剪／补边、全部下载打包场景不作正式完成保证 |
| M06 多平台 | 当前显示配置、其他平台输入、批次与结果规则、8平台测试及43复制断言 | 正式名单快手／淘宝待确认；不恢复视频号，不做自动发帖 |
| M07 作品与导出 | 收藏／暂存／恢复／追加版本／作者保留；服务状态按owner保存；保存失败有提示 | P01云草稿和跨设备正式身份同步延期；并非所有旧导出格式均有独立生产验收 |
| M08 账户权益 | 独立演示登录、Plans选档确认、实际高级Mock、登出撤权；服务四档和预算隔离 | 正式认证、邮箱验证、找回、支付、退款续费延期，保留原接口与方案 |
| M09 设置帮助 | 音效／动效设置、现有错误提示与帮助入口；动效跨标签同步逻辑保留 | 全部跨页面提示音触发规则、完整使用说明／教学视频、正式隐私与AI标识未完成验收 |
| M10 Logo动态视觉 | 已批准05F/V15视觉、Logo、现有动效及减少动画开关、独立实验室保留 | 不称静态截图证明全部动画正确；D1–D4正式集成和全面性能／无障碍验收另审 |

关键代码索引：[完整创作输入契约](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/src/shared/creationInput05f.ts)、[CSV与Excel样例分支](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/src/candidates/c05f/Dialogs05F.tsx)、[统一资产校验及容量](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/server/assets.ts)、[一致性备份恢复](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/server/backup.ts)。

M01字段保留 `prompt` 全文及 product、topic、keywords、tags、goal、facts、writingStyle、minWords/maxWords/unlimitedWords、wordCount、specification、sellingPoints、audience、tone/toneTraits、campaign、contentKind、imageStyle/imageDimensions、platformRequirements；另有references、imageCount、imageSize/imageResolution、platforms/versions、brand修订和useData。它们平级提交，不让自然语言覆盖结构化字段，也不让模板替换全文。服务预算与输出上限仍有效，“不限字数”不是无限费用许可。

### 平台分歧及输出规则

| 对象 | 可核实事实 | 当前处理 |
| --- | --- | --- |
| 历史8平台 | PR #5含快手，视频号被删除；历史还保留知乎待核实语句 | 不把旧列表直接覆盖现有代码；知乎已有后续明确结果／复制验收，早期“待核实”不否定该授权 |
| 当前可见默认列表 | channels05f.ts列小红书、抖音、微信朋友圈、微信公众号、淘宝、微博共6行；另有“其他平台”输入 | 六行不等于正式完整平台政策；B站／知乎通过其他平台及测试覆盖，不虚构固定8个按钮 |
| 当前浏览器测试 | 小红书、抖音、微信朋友圈、微信公众号、淘宝、微博、B站、知乎 | 8平台测试成功不能批准淘宝替代快手；两者取舍仍待用户决定 |
| 视频号 | 通用服务结果测试可出现任意平台回退用例 | 不是恢复视频号产品入口／正式名单的授权 |
| B站 | 标题并入正文，不显示独立标题或标签；复制正文含并入标题、不含标签 | 保留 |
| 微博／知乎 | 隐藏独立标题，展示正文和标签；单独复制正文不夹带隐藏标题或标签 | 保留 |
| 其他平台 | 有独立标题时可复制标题；所有平台可复制正文；现有整篇复制不变 | 保留，不自动发布 |

证据：[六行显示配置](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/src/candidates/c05f/channels05f.ts)、[其他平台输入](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/src/candidates/c05f/studio/Studio05F.tsx)、[8平台剪贴板测试](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/tests/pr17-results-e2e.mjs)、[标题／正文／标签投影](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/src/candidates/c05f/studio/resultPresentation05f.ts)、[PR #17](https://github.com/bin0404/marketing-copy-generator/pull/17)。

## 7. 历史PR #1／#5／#8独立语义复核

| 历史PR／精确SHA | 保留的价值 | 已被覆盖／不可带入当前版 | 建议（本轮不执行旧PR操作） |
| --- | --- | --- | --- |
| #1 `acc46d08685d8dfb282958b3dd45138a0e1f3f9f` | 旧D私有访问、DeepSeek短文案试验、CloudBase部署研究和历史证据 | 共享ADMIN_ACCESS_TOKEN、全站旧配额、10–300限制、旧根路由／容器／CI，与05F多用户服务不同；历史4次付费试验不授权新增调用 | 排除12层主链；原分支和PR保留，是否关闭／归档由后续批准；可抽取经验，不能整包合入或交叉复用权限 |
| #5 `c8489f8323969b7d07f9eed5ba594b78cebcc375` | 产品命名、M01–M10/P01–P05、自然语言平级、M03.2、05F来源、最新自由稿分工 | 较早D三栏、九候选、固定动物／15–20动效建议、五页重做、前端固定交ChatGPT、腾讯混元等历史语句不能恢复为要求；“尚无最新源码”已过时 | 不直接合入作为现行规范；保留五份原文，本索引建立最新覆盖关系 |
| #8 `00285b3b96780f2678352af875df0df8b25e21dc` | 顶部批准价格／额度、成功结果计量、北京时间、未来账户持久化、APIMart方向 | 下文“价格待批准”、旧¥588/¥68、只有三身份、商家尚无实现、统一接PR1等已过时；历史成本示例不能作当前真实费率 | 两份原文保留；已定价额不重议；跨设备目标保留但随C02/C04延期；不把SaaS许可／付款当批准 |

核查路径：#1自身34个变更文件；#5自身5份Markdown；#8相对其PR #6父基线仅2份Markdown，不能把与main比较时包含的05F导入文件误算成#8新增产品。原文链接：[PR #1](https://github.com/bin0404/marketing-copy-generator/pull/1)、[PR #5](https://github.com/bin0404/marketing-copy-generator/pull/5)、[PR #8](https://github.com/bin0404/marketing-copy-generator/pull/8)；Git差分清单在审核包 `historical-pr-analysis.json`。

## 8. 安全质量状态与未来迭代

| 项目 | 当前已完成范围 | 仍未解决的发布边界 |
| --- | --- | --- |
| C01 | 可信代理解析、SQLite分层防刷与匿名份数限制，Mock已验 | 分布式来源／大NAT、真实代理拓扑和公网流量尚未验 |
| C02 | 未来已选邮箱路线，Mock夹具／文档保留 | 正式验证、邮件商、域名、发信、账号恢复全部延期；不是已上线验证 |
| C03 | 预留／实际用量／unknown对账、日月累计预算、超额停机，Mock已验 | 真正模型tokenizer、费率与成本上界尚未冻结，真实付费仍拒绝 |
| C04 | 未来owner/rev/幂等／删除／unknown查询契约留档 | 当前P01草稿主要sessionStorage；未做正式跨设备同步 |
| C05/C06 | 完整图片解码、统一上传生成容量及多连接竞争测试 | OS级CPU／RSS资源上限、多主机、生产容量与全部原生许可未验 |
| C07 | SQLite/WAL和资产一致备份；合成18表恢复及unknown预留保持 | 生产RPO/RTO、保留加密、签名密钥、异地存储、真实运维演练未验 |
| C11/C12 | Vite8.1.6、Node24.22.0/pnpm10.34.7；审计零公告；97浏览器／43复制已在GitHub实际执行 | 不是未知漏洞／全量原生CVE保证，不能替代生产安全测试 |
| 其他发布治理风险 | 历史风险保留 | 真实费用可持续性、供应商书面商业授权、大陆无VPN、AI标识／隐私备案和正式发布审批未完成 |

进一步资料：[Issue #19](https://github.com/bin0404/marketing-copy-generator/issues/19)、[Issue #22](https://github.com/bin0404/marketing-copy-generator/issues/22)、[Issue #27](https://github.com/bin0404/marketing-copy-generator/issues/27)、[Issue #29](https://github.com/bin0404/marketing-copy-generator/issues/29)、[Issue #31](https://github.com/bin0404/marketing-copy-generator/issues/31)，以及 [C04未来契约](https://github.com/bin0404/marketing-copy-generator/blob/3709a98790138f6225e97509f34b3ba143461d8b/prototypes/05f/docs/issue29-future-draft-sync.md)。历史供应商／邮件价格仅作当时资料，本轮没有重新核价、法律判断或购买服务。

下一阶段只建议：①由用户确认平台名单及未来保留政策；②单独审查免费演示环境的静态入口、是否暴露API和旧认证路径；③明确生产画像、运维／合规／费用验收清单；④获新授权后再按小批次开发。不要因本文列出待办就启动认证、支付、云同步或视觉修改。

Issue33 时点原型 U07（销售刷新）、U11（品牌引用刷新）、U26（旧额度测试）为 3 项 DEFERRED，历史报告不改写；Issue37 的直接修复与正确北京时间日／月规则验收见 [05 本地恢复审计](05-local-recovery-audit.md)。服务端持久化／周期测试通过本身不等于原型通过。当前演示用途与真实生产功能需分别判断，不从“Mock验收通过”推出“所有M模块完成”。

后续静态候选已进入Issue41本地/CI隔离检查，结果见[06 静态准入报告](06-static-demo-release-readiness.md)。Google Fonts大陆访问与视觉保真仍未验证；不改变本文件历史决定或授予上线权。

## 9. 证据与停止线

后续默认交付与现行方案索引见 [Codex固定交付规范](03-codex-delivery-standard.md)。

详细12层模拟合并、每层SHA／tree／回滚点、原始CI证据及脱敏包边界见 [堆叠预合并与发布准入报告](02-stack-premerge-audit.md)。本批没有修改产品、锁文件、工作流或既有历史文档，没有重新执行整套业务／浏览器测试；复用精确同树的PR32原始Actions记录，并将此次Git审计与历史测试分别标识。

PR32 ChatGPT独立通过的是GitHub可核验C11/C12范围；其Review没有逐件检查本机完整ZIP、189文件哈希和18对Mac截图。本次继续只作如实索引，不把Codex本机核对标成ChatGPT独立验收。完成文档Draft PR后停止，等待本轮独立审核。

## 最新核查：Issue #56（2026-10-27）

[14 Sites 原生安全与费用](14-sites-native-security-and-cost.md)：PR55 部署/演示证据已独立通过，公开安全仍未通过。站点继续 owner-only，H01 原生头能力未获确认；当前 Pro 包含托管依据已核实，专属余量与未来费用未知。仅文档研究，不改变现行视觉、业务、会员政策或启用正式服务。

## Issue #58 当前安全评估边界

[15 纯静态Mock公开安全专项](15-sites-public-demo-risk-assessment.md)：用户选择方案B，仅审计和localhost部分meta实验。未复现HIGH，产品/视觉不变；不启用正式认证、支付、供应商、真实数据或公开访问。是否接受剩余风险由ChatGPT独立审核后交用户决定。

## Issue #60 原站接管现状

[原站接管核查](16-sites-account-handoff.md)：原 ID/URL 存在；新 Sites 连接器仍无可用编辑权限。原所有者个人账户，尚无共同工作空间证据。用户在核查期间手动公开，当前 UI 已显示公开；Codex 未修改受众，H01未修复。本轮仅文档，后备重建必须另批。

## Issue #62 原站匿名公网验收

[匿名验收报告](17-sites-anonymous-public-acceptance.md)：全新未登录Chromium完成首页、七页及主要Mock功能，15项通过；4个HTTP安全头仍缺失，3项明确暂缓。可作为合成静态Mock面试演示，不是正式SaaS。原站未变，未重新部署；接管仍受阻。

## Issue #64：求职展示文档包（不修改网站，2026-10-27）

用户决定当前暂不亲自操作账号或网站，下一阶段优先复用已通过[PR63独立审核](https://github.com/bin0404/marketing-copy-generator/pull/63#pullrequestreview-5662681910)的静态公开演示，制作[90秒／5分钟求职导览、功能真实性矩阵与面试问答](18-interview-demo-and-user-guide.md)。这属于纯文档工作，不等于现有Site版本变化或B18全部用户教程/视频完成。四项HTTP安全头H01缺失及当前仅Mock、真实AI/支付延期结论保持有效。
