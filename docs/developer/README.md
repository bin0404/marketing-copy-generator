# 云笔工坊AI｜开发者手册

作者：李斌

事实核查基线：PR #38，Commit `dd8b2131855cf24df95bdae286c5b7f5662c36ac`，tree `6a27b4b3da4eb6eef0eac8717fd1b9c33b386cb4`。核查日期：2026-10-26（北京时间）。本轮授权：[Issue #39](https://github.com/bin0404/marketing-copy-generator/issues/39)。本手册与代码一起版本管理；下列相对链接打开的是所阅提交的文件，不随 main 漂移。

**当前是 05F/V15 本地演示及免费 Mock（模拟）验证版本，没有正式发布。** PR 审核通过、Draft PR、CI 通过、package.json 的 `1.0.0` 和 Figma Version 15 均不代表生产版本。2026-10-26 GitHub 查询 Release/tag 均为空，技术主链未合并；真实认证、支付、收费供应商及生产部署仍未获本轮授权。

## 按任务阅读

| 读者需要 | 入口 | 内容 |
| --- | --- | --- |
| 首次接手并跑通免费测试 | [快速开始](quickstart.md) | 精确基线、运行时、原型与服务 Mock、可复制命令 |
| 理解项目、页面和数据流 | [架构](architecture.md) | D 与 05F 边界、P01–P05、M01–M10、身份和存储 |
| 查询技术契约 | [接口与数据](api-and-data.md) | 真实路由、字段、状态码、18 表、快照及任务状态 |
| 修改代码并交付 | [开发与测试](development-and-testing.md) | 分支、回归、CI、脱敏、每个 PR 的同步规则 |
| 处理安全与数据恢复 | [安全与运维](security-and-operations.md) | 防刷、预算、图片、离线备份、环境变量 |
| 查看用户可理解的变化 | [CHANGELOG](CHANGELOG.md) | Unreleased 与真实发布分开 |
| 追溯每一阶段 | [开发历史](development-history.md) | PR、Issue、完整 SHA、日期、审核／合并／发布状态 |
| 决定后续工作范围 | [未开发功能台账](BACKLOG.md) | 状态、依赖、触发条件、验收与授权边界 |
| 理解为何放弃旧方案 | [决策记录](DECISIONS.md) | 当前决定和被替代方案，不覆盖历史原文 |
| 排障和移交 | [故障排查与交接](troubleshooting-and-handoff.md) | 诊断顺序、回滚、交接清单 |
| 独立审核本批 | [手册核查报告](handbook-audit.md) | 文档范围、原始测试、源码未变证明、CI 与缺口 |

产品决定入口仍为 [现行制作方案](../current/01-current-plan.md)，交付遵循 [固定规范](../current/03-codex-delivery-standard.md)。其历史基线不会因新增手册被悄悄改写；最新 U07/U11/U26 结果见 [PR #38 审计](../current/05-local-recovery-audit.md)。先读用户最新明确授权，再读现行决定、精确源码与证据；旧提案不自动获得施工权。

后续核查入口：[Issue #41 纯静态准入报告](../current/06-static-demo-release-readiness.md)。基于PR40，新增本地/CI安全门禁，尚未对外发布；本页上文PR38事实与Issue39建档记录保留为历史。

最新核查：[Issue #43 静态托管规则](../current/07-static-host-policy-readiness.md)。Issue39/PR40和Issue41/PR42已分别通过独立审核，仍未合并／发布；本轮只在localhost验证独立宿主，不是生产部署。Issue43已通过[PR44独立审核](https://github.com/bin0404/marketing-copy-generator/pull/44#pullrequestreview-5654286449)，仍未合并／发布。最新[Issue45发布决策包](../current/08-static-demo-publishing-options.md)只比较方案、费用、字体和准入条件；[运维决策清单](security-and-operations.md#静态演示发布决策与运营清单issue-45)用于下一轮明确授权，当前待独立审核。

## 文档约定

“已确认”表示产品决定；“已实现”需具体源码；“仅 Mock”表示合成数据或替身；“部分开发、延期、取消、被替代、待决定、未验证”均不能写成完整正式功能。“已批准未施工”只指确有历史批准的目标，仍需当前工单启动授权。台账中的优先级是建议，不是批准。HTTP 是实际服务接口；表内标“未来契约”的路径尚不存在。

各页提供源码链接。源码路径相对于仓库根目录；命令明确工作目录。任何验证结论标记执行时间、精确 SHA、命令与原始日志；未做的生产验证直接写“未验证”。不把开发历史当产品发布日志，也不把静态像素一致当动画验收。

组织方法参考 [Diátaxis 的四类文档](https://diataxis.fr/)、[arc42 的架构记录框架](https://arc42.org/documentation/) 和 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，按本仓库实际规模裁剪。接口清单是 Markdown 参考，不声称已经维护机器可读 [OpenAPI](https://spec.openapis.org/oas/) 定义。

## 最新实操状态（2026-10-27，Issue #54）

[Issue #54 Sites 实操与公开准入核查](../current/13-chatgpt-sites-deployment-audit.md)：已保存并实际部署第 1 版；短暂公开测试后发现安全响应头缺失，已恢复仅自己可见。静态 Mock 功能通过不等于公开安全准入通过。正式 SaaS、收费 AI、认证和支付仍未启用。

## 当前核查状态（2026-10-27，Issue #56）

[Issue #56 原生安全头与套餐权益核查](../current/14-sites-native-security-and-cost.md)：PR #55 的部署/演示证据已通过独立审核，公开安全仍 NO-GO。当前仅所有者可见；未找到已验证的原生静态安全头入口，平台整体能力 UNKNOWN。官方已明确当前 Pro 包含托管，精确额度与未来收费未知。本轮只读研究和文档交付，不改产品、不部署。

## 最新核查（2026-10-27，Issue #58）

[Issue #58 纯静态 Mock 安全专项](../current/15-sites-public-demo-risk-assessment.md)：基于已审核 PR57；本地20项安全检查和七页对照通过，未复现HIGH，产品不变。H01未关闭，当前Sites只读查询NOT_FOUND，最近已验证owner-only不等于本轮复核成功；不重新公开。独立审核尚待完成。

## 最新核查（2026-10-27，Issue #60）

PR59 已通过[限定范围独立审核](https://github.com/bin0404/marketing-copy-generator/pull/59#pullrequestreview-5662177374)。[原站接管核查](../current/16-sites-account-handoff.md)：原站存在；新连接器接管受阻。当前公开状态来自用户手动操作，未修复 H01；原站版本尚不能重新读取。上文 owner-only/UNKNOWN 为历史时点。

## 最新核查（2026-10-27，Issue #62）

PR61已通过[独立审核](https://github.com/bin0404/marketing-copy-generator/pull/61#pullrequestreview-5662434788)，接管仍BLOCKED。[匿名公网验收](../current/17-sites-anonymous-public-acceptance.md)通过15项主要功能/访问测试；H01四头缺失，部署元数据等3项暂缓。原站可用于限定合成Mock展示，不代表正式安全上线。没有站点/产品变更。

## Phase F｜求职作品集与试用说明（Issue #64）

[云笔工坊AI求职演示与用户使用说明](../current/18-interview-demo-and-user-guide.md)包含90秒短讲、5分钟匿名静态Mock导览、用户安全提醒、真实能力矩阵和10个面试问答；只根据已审核05F现行方案、Issue58安全测试及Issue62匿名公网验收整理。**这是不触碰网站的Docs-only制作，不能把帮助入口/视频或者真实收费AI写成已经开发。** 用户本轮不需登录或完成任何Site操作。

## G-C1／G-C1R 与 G-C2｜整合候选的两项异常记录（2026-10-29）

以下记录针对**根旧 D 产品与 05F/V15 主链的隔离模拟整合**。G-C1/G-C1R 是只在独立工作树运行的实验，不能把实验通过写成已合并 main、已部署网站或已解决公网安全问题。对照基线：main `edbaf78ae1281435ac91c5216801f64967222bc5`；PR #67 `b62b3cba5b1b52d97d86f5077bd956f5ccb333e2`。核对记录：[G-C1 独立审核](https://github.com/bin0404/marketing-copy-generator/pull/67#pullrequestreview-5687846842)、[G-C1R 独立审核](https://github.com/bin0404/marketing-copy-generator/pull/67#pullrequestreview-5688083599)。

### 异常一：根 D CSS 构建体积非预期增长

- 原 main 根 CSS 为 **27,053 字节**，SHA-256 `2c77608dfc5726387c2b0e2982c9a42285b9aa7d6ef94cd810fd447b1b17a4d1`；完整候选自动扫描时为 **86,262 字节**，多 **59,209 字节（+218.86%）**。
- 将 main 旧文件换用候选依赖构建，CSS 仍为 27,053 字节、相同 SHA-256；隔离实验只排除 `prototypes/05f/src` 时降至 27,880 字节，说明增量主要来自 Tailwind v4 扫描新增 05F 源码，而非仅仅升级 Vite。
- G-C1R 在隔离实验的根 `src/index.css` 使用 `@import 'tailwindcss' source(none);`，只扫描根 `src/`、`index.html` 时 CSS 为 27,016 字节（比 main 少 `.end` 规则）；再扫描根 `tests/` 时，与原 main CSS **逐字节及 SHA-256 一致**。根 `tests` 中普通文本也能命中 `.end`，以后新增测试文本可能重新影响产物。
- 用户批准 G-C2 在**新的独立整合候选分支**实施限定扫描：根 `src/`、根 `index.html`、根 `tests/`，以保留原 main CSS 字节为验收条件。不得改变 05F 的 CSS、页面视觉或历史 PR。若不同环境构建产物不一致，须保留 FAIL 并重新分析，不能静默更新预期哈希。
- 根 D 实验覆盖 1440×1000 与 390×844 的四个显示状态、14项测试、类型/构建及焦点轮廓检查，**不代表所有隐藏状态、动态类与无障碍情况已验收**。

### 异常二：P04 首次视觉比较的区域外微小差异

- G-C1 **首次 FAIL 保留**：P04 共 4,921 差异像素，其中 4,690 位于已批准的页底说明文字区域，另 231 位于右侧状态、卡片和按钮/图标边缘（约 `x=1274–1499、y=533–744`），最大颜色通道差为 **2/255**。
- 首次与复测的**基线截图一致**，差异来自第一次候选截图；因此不能归咎于旧基线被替换。G-C1R 在 macOS Chromium 156、1600×1400、DPR1、固定时间/随机数、冻结动效及阻断外部字体的条件下，300ms×5、1000ms×5 共十次检查，均仅有允许区域内的 4,690 像素差异，区域外 **0**。
- 结果与抗锯齿或合成舍入的细微波动相符，但**首次确切触发机制 UNKNOWN**；不允许把原 FAIL 改写成 PASS，也不据此宣称所有屏宽、字体、设备及动画时序零差异。线上 Google Fonts 保真未验证。

### G-C2 首轮 CI 意外失败与严格防回归处理

- G-C2 最初提交 `0a4b52ea244f8a0954d2ccd8da1bb2e4ac511d03` 的根 `Frontend CI` **SUCCESS**：CSS 恰为 27,053 字节，SHA-256 与 main 完全一致；开发者文档及05F类型/业务检查也成功。**首次 05F Mock Browser E2E** [GitHub 记录](https://github.com/bin0404/marketing-copy-generator/actions/runs/40752300257) **FAIL** 于 `local-recovery-visual`，后续 ZIP 专项被跳过，不能算该 HEAD 的全量浏览器验收通过。
- 从失败保留的原始七页面 PNG 独立检查，P04 的差异像素 **4,452**，均在此前批准的页底文字范围，另外六页均为 **0**；旧视觉检查脚本还会将获批变更的根 `src/index.css` 识别为未经批准的源码改动。故本批以**精确旧 CSS → 已批准扫描声明**的文本匹配作唯一例外，不扩大其他文件白名单，不放宽任何视觉像素范围。
- 原 G-B4R 的产品 Git tree 与六静态文件哈希继续保留在历史独立工作树；新 G-C2 使用单独的 `gc2-candidate-inventory.json` 和 `static-host-gc2-readiness.mjs` 绑定新的测试树。此次必要测试变更不得被冒充为已有旧静态基线不变。**修复后的精确提交仍须通过完整 GitHub CI，首次失败保留为历史证据。**

### G-C2 合并与发布停止线

G-C2 只创建**面向 main 的整合 Draft PR 用于审查**。需核实根 D 构建 CSS 字节/哈希、根 D 与 05F 的类型、构建、免费 Mock、浏览器、安全、视觉和完整差异；任一失败如实记录，不自动放宽约束。主链 #65/#66/#67 及其他旧 Draft 不合并、不更改 base。B07 Excel 继续暂缓；ZIP 精确 32 MiB 边界、低内存与部分实机浏览器仍未验证；ChatGPT Sites 的 H01 安全响应头缺口未关闭。**GitHub Draft PR ≠ main 合并 ≠ 网站部署 ≠ 正式 SaaS 生产验收。**

## G-C3R｜合并后恢复回归诊断（2026-10-29）

作者：李斌。main 合并提交 `d10e211948513642c5ca5a794ba6182e72d6e432` 的[静态工作流 40757256542](https://github.com/bin0404/marketing-copy-generator/actions/runs/40757256542) 在六组 97 项之后 `local-recovery-e2e` 失败、独立产物比较跳过；同提交[独立浏览器工作流 40757257101](https://github.com/bin0404/marketing-copy-generator/actions/runs/40757257101)成功。此前 [40753516070](https://github.com/bin0404/marketing-copy-generator/actions/runs/40753516070) 同一候选首次相同测试名称失败、第二次成功；[40752300257](https://github.com/bin0404/marketing-copy-generator/actions/runs/40752300257) 则是不同的视觉源码守卫问题。原始失败日志未暴露子进程断言，具体原因 **UNKNOWN**，不能推断这几次根因相同。

G-C3R 为 E01–E08 增加合成数据的阶段、时间、错误类型及相对位置，E04 记录并发数量、唯一 ID 数与刷新前后记录数，不输出存储原文或凭据。CI 以固定样本各执行 E04 五次、完整测试五次，不自动重试、不削弱业务断言。Mac 本机固定样本分别 5/5、5/5 通过；这是未复现，不是根因已修复。GitHub CI 的运行与原始诊断须以本次实际运行结果为准。当前故障及 Issue #69 保持 OPEN，未完成复核前不得声称已关闭；详见 [G-C3R 审计](../current/23-gc3r-recovery-audit.md)。

G-C3R 首次 GitHub 固定样本十次通过，但 [40760358928](https://github.com/bin0404/marketing-copy-generator/actions/runs/40760358928) 的 P04 视觉检查出现批准区域外 8 像素，另一个[静态运行 40760359146](https://github.com/bin0404/marketing-copy-generator/actions/runs/40760359146) 在历史基线视觉子检查失败；两者不能归因于恢复测试。具体证据与范围见 G-C3R 审计，所有失败保留。

第二批 GitHub 固定样本 [40761229997](https://github.com/bin0404/marketing-copy-generator/actions/runs/40761229997) 的 E04 第 1、4 次出现 307 而非 308 条，20 次均返回且 ID 唯一；整套 5 次通过。无法仅凭总数判断是初始数据差异还是保存丢失，根因仍 UNKNOWN；十次结果均已保留，继续通过更细的初始化和持久化命中计数调查。

G-C3S 使用独立测试注入记录 E04 双标签锁、匿名事务 ID、快照版本/数量和生命周期；本机四种固定交错各 5 次通过。对 G-C3R 的 307 条原始失败，种子差异与写入丢失仍待失败当次证据区分，Issue #69 保持 Open。详见 [G-C3S 追踪报告](../current/24-gc3s-e04-trace.md)。

G-C3S 首轮 [GitHub 追踪 40764807035](https://github.com/bin0404/marketing-copy-generator/actions/runs/40764807035) 20 次中并发第 1 次复现 307：两个种子均 288；B 标签最后一次写入 revision 20/308 条，而 A 首次读取到 revision 19/307 条、随后收到 revision 20 存储事件。证据支持跨标签状态尚未传播的测试时序解释，但首次断言失败后未验证刷新结果，历史失败及产品数据持久性不能据此一概判定；见 [G-C3S 报告](../current/24-gc3s-e04-trace.md)。

G-C3T 按已审核范围为 E04 增加最多 2 秒的双标签最终状态观察，保留立即的 20 次成功/唯一 ID 和 308 条、20 ID 持久化及双标签刷新断言；阻断读取和真实删除合成记录两项负控必须超时失败。测试窗口不构成新产品同步时限承诺；详见 [G-C3T 审计](../current/25-gc3t-convergence-audit.md)。Issue #69 保持 Open。

G-C3U 对 40767057101 两次历史视觉子检查失败进行独立排查：锁定 G-B3R 与 G-C3R 原提交，保留零像素断言与原始历史哈希；Mac 各三次均通过，原失败具体像素与触发原因仍待 Linux 实证。见 [G-C3U 审计](../current/26-gc3u-historical-visual-audit.md)。

G-C3U [Linux 固定诊断 40804067964](https://github.com/bin0404/marketing-copy-generator/actions/runs/40804067964) 六次历史原始零像素检查通过；Mac 与 Linux 的 P01/P04 字体探针有不同系统回退字体，但同宿主预览与托管两侧一致。历史失败的具体页面、像素和根因仍 UNKNOWN；原失败保留，详见 [G-C3U 审计](../current/26-gc3u-historical-visual-audit.md)。

G-C3U 初始诊断提交的 [完整静态工作流 40804205189](https://github.com/bin0404/marketing-copy-generator/actions/runs/40804205189) 当次通过；历史 40767057101 两次失败和原因未知仍保留，不能将一次通过外推为永久稳定。

## G-C3V｜回传格式与整合风险

Codex 与 ChatGPT 的交付顺序现为工作报告、验收结论、异常与风险、下一步、最后按需列回传文件；详细规则见 [固定交付规范](../current/03-codex-delivery-standard.md)。PR #70–#73 为堆叠 Draft，历史视觉失败仍 UNKNOWN，Issue #69 未关闭，具体整合条件与回滚边界见 [G-C3V 风险审计](../current/27-gc3v-delivery-risk-audit.md)。

## G-C3W｜合并前异常与剩余风险（2026-10-29）

**当前结论：主链 #70–#74 尚为堆叠 Draft；可以准备隔离整合决策，但不批准合并 main、关闭 Issue #69 或公开/生产部署。** 本轮仅文档审计，不改业务、视觉或测试断言。完整风险矩阵、链接、精确 SHA 与回滚预案见 [G-C3W 整合风险决策报告](../current/28-gc3w-premerge-risk-decision.md)；后续事故排查步骤见 [故障排查与交接](troubleshooting-and-handoff.md)。

| 异常／风险 | 真实证据及现状 | 开发者下一步动作 |
| --- | --- | --- |
| **E04 307/308 记录非确定性** | [Issue #69](https://github.com/bin0404/marketing-copy-generator/issues/69) 继续 **OPEN**。G-C3S 在 A 初读 revision19/307/19命中、B 已写 revision20/308 后观察到 storage 事件；原失败无刷新后最终证据。G-C3T 保留20成功/20唯一 ID，最多2秒等双标签观察308/20命中并分别刷新，两个负控按预期超时，但不证明生产零丢失。 | 保留 #69、历史 FAIL、超时与缺失检测；若再次出现收敛后仍307或ID缺失，则转查事务/持久化，**不靠重试、降低断言或延长时间掩盖**。 |
| **历史静态视觉偶发 FAIL** | [40767057101](https://github.com/bin0404/marketing-copy-generator/actions/runs/40767057101) 的 G-B3R/G-C3R 两次 FAIL 均只公开子进程 exit1，失败路由/像素/原因 **UNKNOWN**。[#73 完整静态 40805305926](https://github.com/bin0404/marketing-copy-generator/actions/runs/40805305926) 对其 SHA SUCCESS、历史视觉固定复测6/6成功。 | 不把历史失败改写成 PASS；保留零像素阈值及历史哈希。如再失败，及时保留原始脱敏配对 PNG、具体路由、变化像素、bbox、最大通道差和浏览器/字体环境。 |
| **合并与 CI 边界** | main `d10e211948513642c5ca5a794ba6182e72d6e432`；#70→#74 连续堆叠、均 Open/Draft。#74 文档 CI 416/416 与根前端通过，**未在 #74 HEAD 重跑整套05F**，先前完整静态通过来自 #73 HEAD。主分支保护读取 HTTP403，规则集读取 HTTP403（权限/套餐限制）。 | 合并前锁定新 SHA/tree、模拟累计差异、重核分支权限与所有必需 CI；未经用户独立许可不得复制五层补丁、点击合并、强推、改历史 PR base/head。 |
| **公网 H01 安全头** | 原 ChatGPT Sites 匿名公网报告记录 CSP、X-Frame-Options、nosniff 与 Referrer-Policy 四头缺失；本轮未重验原站精确部署版本、权限或安全头。 | 正式公开/上线仍阻断；目标托管环境真实 HEAD/GET、Worker/CSP 与回滚另行验收。 |
| **浏览器/导出/资源界限** | B08 的 TXT/PNG/JPEG/ZIP 是合成 Mock 限定验收；Chrome/Safari/Edge 真机、完整 Firefox 桌面、ZIP 精确32MiB、低内存/长期 RSS 回落、线上字体/动画/Worker仍 **DEFERRED**。 | 不冒称跨端/生产通过；仅在另行批准的设备、环境及资源边界下验收。 |
| **正式 SaaS 与长期未开发项** | 实际身份/找回、支付、真实 DeepSeek/APIMart 许可与预算、生产持久化备份/隐私合规等尚不具生产准入；**B07 Excel 继续暂缓**。 | 禁止擅启收费调用、购买或站点正式上线；按 BACKLOG 另立任务授权。 |

**决策边界：** PR #70–#74 的开发测试成果与 G-C3W 风险文档可以进入独立整合方案评审，**不是** main 合并批准。实合并需用户另行选择具体候选、接受/拒绝上述残余风险、确认合并权限与隔离回滚。网站部署是另一个单独授权。所有报告仍按 [固定顺序](../current/03-codex-delivery-standard.md)：先工作报告及结论，文件请求放最后；无需文件则写明“本轮无需回传文件”。

## G-C3Z｜最终整合前异常与剩余风险（2026-10-29）

**当前决策：可以审查和准备最终整合草案，但尚未批准创建面向 main 的远端整合 Draft PR，更未批准合并或发布。** 详细版本化矩阵见 [G-C3Z 风险与交接报告](../current/32-gc3z-premerge-risk-handoff.md)。本批文档核查基线：main `d10e211948513642c5ca5a794ba6182e72d6e432`、已审核 #75 HEAD `194a5eb9765d1dc42718a07c327d8a0df6e8a386`；G-C3Y 本地候选 `f79b0ae53a5ad881188b307207a66bc5b440b971` **尚未推送 GitHub，因此没有同SHA的远端CI**。

| 异常与风险 | 目前可信结论 | 开发者操作与停止线 |
| --- | --- | --- |
| **E04 307/308、Issue #69 OPEN** | G-C3S 中 B 已写revision20/308，而 A 初读revision19/307、之后收到storage事件；旧失败无刷新后的最终持久化证据。G-C3T 的2秒观测与20 ID双标签严格核验、两项负控已限定通过。 | 保留历史 FAIL 和原始诊断，不宣称生产零数据丢失；若等传播后仍307/缺ID，停止合并调查实际持久化，不自动重试、增加窗口或降低断言。 |
| **G-B3R / G-C3R 历史视觉失败** | [40767057101](https://github.com/bin0404/marketing-copy-generator/actions/runs/40767057101) 两次原视觉子进程 FAIL，路由与像素细节、触发原因 **UNKNOWN**；#73 后续完整静态通过不抹消原失败。 | 保留原零像素门槛、历史静态清单；再现时采集配对PNG、差异像素、bbox、最大通道差、字体/环境和退出码。 |
| **G-C3X 预演命令异常** | 首次业务37项断言通过却因输出目录缺失 `ENOENT` 导致进程FAIL；创建目录后重跑37/37 PASS。两次构建diff命令错误后，第三次正确执行成功。 | 区分原失败与独立补验，不能把首次退出码1记成通过；检查输出目录、实际命令、退出码和重建哈希。 |
| **合并规则/远端验收** | main 基本字段 `protected:false`；分支保护与rulesets两个接口返回HTTP403，完整合并规则 **UNKNOWN**。#75→本地G-C3Y未推送，旧GitHub CI不能当新候选CI。 | 未通过有权限账户核实、冻结最终HEAD/tree、跑对应GitHub免费CI及验证模拟rollback，不得合并main、改旧Draft或强推。 |
| **公网站点与产品边界** | Sites H01四个HTTP安全响应头仍有缺口；真机Chrome/Safari/Edge、ZIP精确32MiB、低内存/长期RSS、Worker内部取消和线上字体尚未完成；真正认证、支付、收费AI和生产备份未达正式准入，B07 Excel继续暂缓。 | Mock/本地安全通过不等于可发布；任何公网部署、付费调用、真实数据及配额变更另行批准。 |

**GitHub和本机证据必须分层记录。** G-C3X/G-C3Y 的隔离模拟 merge/revert 是本机限定证据，不能写作本轮 GitHub 独立重放；Git revert 也不会自动回滚站点或用户数据。详见 [交接排障步骤](troubleshooting-and-handoff.md) 和 [固定报告规范](../current/03-codex-delivery-standard.md)，回传文件要求一律置于报告末尾。

**G-C3Z 合并后增量状态（2026-10-29，原合并前记录保留）：**经用户授权，[PR #77](https://github.com/bin0404/marketing-copy-generator/pull/77) 已采用普通 Merge Commit 合入 main，合并 SHA `79c7d58fcbf7af14895792ba27a74090b235bc14`，tree `140c8d19e471e0227d22d238c0be515e7c098964`；双亲分别为旧 main `d10e211948513642c5ca5a794ba6182e72d6e432` 与原 #77 HEAD `ce53d1015c1a01f7c518b0c29d91712d6c682a43`。GitHub **自动**将 [PR #70](https://github.com/bin0404/marketing-copy-generator/pull/70) 标记为间接已合并（原提交被 #77 包含），**并非另行执行一次 PR #70 合并或新增 main 提交**；#71–#76 仍 Open/Draft，[PR #78](https://github.com/bin0404/marketing-copy-generator/pull/78) 仍 Draft/未合并，不能自动改变它们。main 合并后 [Frontend CI 40825736341](https://github.com/bin0404/marketing-copy-generator/actions/runs/40825736341)、[05F Prototype CI 40825736398](https://github.com/bin0404/marketing-copy-generator/actions/runs/40825736398)、[Developer handbook CI 40825736391](https://github.com/bin0404/marketing-copy-generator/actions/runs/40825736391) 均 SUCCESS；完整05F浏览器、静态安全、E04专项和历史视觉**不在 main push 自动运行范围**，尚不能宣称合并后完整验收PASS。原 Issue #69 OPEN、历史视觉 UNKNOWN、Sites H01/正式SaaS 等风险**状态不变**，详情沿用上表，不重复复制。

**G-C4S 合并后新失败（同日增量）：**在 main 精确 SHA `79c7d58fcbf7af14895792ba27a74090b235bc14` 上，[05F浏览器首次手动运行 40827401302](https://github.com/bin0404/marketing-copy-generator/actions/runs/40827401302) 的 `stage-b-e2e` 子进程退出码1，**FAIL**；具体 Bxx 断言/根因 **UNKNOWN**，仅有外层断言与安全截图，不能推断为 E04 或产品缺陷。`summary.json` 为 `complete:false/results:[]`，后续合成 ZIP 验证 **SKIPPED**；其余四项main专项按停止线 **DEFERRED/未启动**。历史同树PR77浏览器PASS不能冲销这次main失败。新问题单独跟踪 [Issue #80](https://github.com/bin0404/marketing-copy-generator/issues/80)；[Issue #69](https://github.com/bin0404/marketing-copy-generator/issues/69) 和视觉/H01等原风险保持原记录，不再复制。**当前main完整浏览器/静态验收NO-GO**；先在隔离环境定位 stage-b 首次失败的安全B编号、断言及时间，再决定是否最小修复。
