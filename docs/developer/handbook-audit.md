# 云笔工坊AI｜Issue #39 开发者手册核查报告

作者：李斌

核查日期：2026-10-26（北京时间）。授权：[Issue #39](https://github.com/bin0404/marketing-copy-generator/issues/39)。产品基线 PR #38 Commit `dd8b2131855cf24df95bdae286c5b7f5662c36ac`，tree `6a27b4b3da4eb6eef0eac8717fd1b9c33b386cb4`。新隔离克隆、新分支 `docs/05f-developer-handbook`，堆叠 base 为 `fix/05f-local-state-recovery`。

## 变更和核查范围

完整读取 Issue39、现有 docs/current 五份文档，核对当前 router、输入契约、store/快照、身份/演示执行、service客户端、HTTP、数据库、policy、engine、providers、assets/decoder、备份CLI、运行配置和CI入口。建立12页手册（含本报告），20项未开发功能台账、13条决策记录、15层技术/文档主链历史和3个排除主链的旧PR；不把历史审核或Mock写成发布。

修改两个现行索引仅增加手册入口；新增PR同步模板、只读Node文档检查器和独立轻量CI。没有修改产品、原工作流、依赖、05F/V15布局/Logo/颜色/字体/CSS/动效、会员规则、登录/付费Mock、服务安全或备份代码，也没有实施任何台账功能。所有新材料署名李斌；本机未配置邮箱，提交仅使用用户允许的 `bin@localhost` 占位，不修改既有历史。

核对GitHub时18个历史PR仍open/Draft/unmerged，main为 `edbaf78ae1281435ac91c5216801f64967222bc5`，Release/tag均为空。PR38独立审核通过由用户与Review确认，不替远端审阅者补记未审的本地私人材料。本批手册等待新的独立审核。

## 本轮实跑与历史复用

| 项目 | 范围／结果 | 可复核证据 |
| --- | --- | --- |
| 本机锁定环境 | Node24.22.0、pnpm10.34.7；全新05F依赖冻结安装，ignore-scripts | [本轮验证JSON](evidence/issue39-verification.json)；没有改锁文件 |
| 本机免费业务回归 | `node --import ./tests/register.mjs ./tests/regression.mjs`；37 PASS、0 FAIL、0 DEFERRED | [完整37条原始输出](evidence/business.log)，不含真实业务数据或凭据 |
| 本机文档检查 | `node scripts/check-developer-docs.mjs`；必需文件、相对文件链接、20条台账完整字段、数据库表和环境配置来源核对 | 本轮GitHub同一检查的原始JSON见新增Developer handbook的artifact；检查器不校验外部URL可达或语义真假 |
| 产品保护 | 基线中 docs/ 以外262个已跟踪文件逐字节相同，包含应用和原CI；新增检查器/模板/工作流单列 | [262文件SHA-256](evidence/protected-files.json)，可与基线和本PR检出文件核对 |
| 本轮根CI | 新PR自动运行根D测试/类型/构建/依赖审计 | 以本PRChecks及精确HEAD的Actions结论为准；最终交付和PR说明附实际run链接，不预写成功 |
| 本轮文档CI | 精确PR head检查文档；无业务导入、网络调用、依赖安装或部署 | Developer handbook运行及developer-handbook-checks产物；最终交付附实际run |
| 05F全套和浏览器 | **本批未重新跑全套**；纯文档路径不触发旧05F/浏览器CI，复用下表精确基线证据 | 未变产品及既有工作流字节证明；不能称本轮新截图/动画验证 |

原PR38证据已实时核对 success、head=上述dd8b完整SHA，artifact未过期（核查时）：

| 历史run | 结果与复用范围 | 产物／到期UTC |
| --- | --- | --- |
| [40309427404](https://github.com/bin0404/marketing-copy-generator/actions/runs/40309427404) | 根14、类型、构建、审计 | root-dependency-audit／2026-11-02 10:42:16 |
| [40309427406](https://github.com/bin0404/marketing-copy-generator/actions/runs/40309427406) | 05F类型/双构建、服务156、业务37、恢复19、安全7、备份 | 05f-verification／2026-11-09 10:43:05 |
| [40309427426](https://github.com/bin0404/marketing-copy-generator/actions/runs/40309427426) | 浏览器97+8+8=113、43复制、7对PNG字节一致 | 05f-browser-safe-evidence／2026-11-02 10:45:47 |

旧根/05FCI使用PR合并测试引用，PR38审计记录其树与head一致；浏览器检出精确head。复用的是不变的产品/配置/测试范围，不声称整个仓库tree仍等于基线（本批文档当然改变tree）。最终Commit/tree从本PR和运行元数据读取，避免把文档中的旧基线SHA当交付SHA；最终回复给冻结手册链接。

## 隐私、限制和缺失证据

公开证据只有路径相对的文件hash、计数、合成测试输出和历史run元数据；没有Key、cookie、token、密码、session数据库、原始HTTP记录或真实用户内容。公开仓库文件与截图可由GitHub审阅，不要求上传ZIP。旧artifact有保留期，过期不能用摘要补齐。

27个历史工作区、119个未跟踪验收文件、2个依赖链接和1个先前复现worktree的保护由Codex本机前后核对；23个原远端head和18个旧PR的head/base/status另核对不变。**详细本机路径/原件哈希清单未上传GitHub**，远端不能独立验证“历史本地文件未动”；这不阻碍对本PR差异/当前源码/CI的独立复核。若审核专门需要该保护证据，再提供小型脱敏包，不要求用户预先上传完整ZIP。

没有新增浏览器截图；视觉证据为本批源文件完全未变＋复用PR38静态对比。没有新作真实供应商、效果、商业授权、正式邮箱、支付、生产备份、合规、大陆无VPN、全量动画或部署验证。台账与决策明确标记这些限制，生产依然NO-GO。

## 回退和停止线

仅对本批文档提交做新的revert即可回退；不需要数据迁移，不修改旧PR/main或历史工作区，不强推。手册同步规则不自动启动台账、合并、部署或收费服务。完成本轮堆叠Draft PR和CI交付后停止，等待ChatGPT独立审核。
