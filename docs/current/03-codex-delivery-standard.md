# 云笔工坊AI｜Codex固定交付规范

作者：李斌

开发与维护入口：[开发者手册](../developer/README.md)（Issue #39，基于 PR #38；不改写本文件原有历史基线）。

生效授权：[Issue #35](https://github.com/bin0404/marketing-copy-generator/issues/35)。本规范优先于历史要求用户每轮上传完整ZIP的交付惯例；不改变已确认业务、视觉或操作权限。

## 1. 默认交付入口与现行索引

以后本项目的Codex任务默认通过GitHub提交代码、版本化审核文档和持续集成（CI）脱敏证据。用户最少只需转发以下信息，不要求重复上传TXT或完整ZIP：

1. 新建或本轮获准补修的Draft PR网址及base分支。
2. 精确HEAD Commit SHA与Git tree SHA，不能只给短SHA或分支名。
3. 同一PR中的审核文档路径，最终回复使用冻结到该SHA的GitHub链接。
4. Actions运行链接、head SHA、成功／失败／跳过／未执行结论和产物入口。
5. 无法通过GitHub独立取得的关键证据、对结论的影响、剩余限制。

现行方案索引（相对链接始终读取当前PR内版本）：

| 文档 | 用途与优先级 |
| --- | --- |
| [01 现行制作方案](01-current-plan.md) | 已确认产品决定、M01–M10/P01–P05、已实现／延期与未来迭代 |
| [02 十二层预合并审计](02-stack-premerge-audit.md) | Issue33时点的主链、历史PR和发布准入；不是最新运行记录 |
| [03 本固定交付规范](03-codex-delivery-standard.md) | 后续Codex交付默认标准 |
| [04 免费演示/API隔离审计](04-demo-exposure-audit.md) | Issue35静态／Mock服务边界、攻击测试及尚未验证事项 |
| [05 本地数据恢复与周期审计](05-local-recovery-audit.md) | Issue37 的 U07/U11/U26 修复、原始复现及最新 CI 证据 |

后续审计：[06 纯静态演示发布前检查](06-static-demo-release-readiness.md)，Issue41回环构建/资源风险与免费CI，不代表部署授权。

最新演练：[07 静态托管规则](07-static-host-policy-readiness.md)。Issue39/PR40、Issue41/PR42已分别通过独立审核，仍未合并和发布；Issue43的localhost模拟已通过[PR44独立审核](https://github.com/bin0404/marketing-copy-generator/pull/44#pullrequestreview-5654286449)，仍未合并、未发布。最新[08 发布决策包](08-static-demo-publishing-options.md)为Issue45只读研究，等待独立审核，不构成部署授权。旧Issue41 JSON保留原字段和当时HEAD；新证据用实际断言导出的 `credentialsForwarded` 与 `credentialIsolationChecked`，须按生成版本解释，不篡改历史证据。当前提交原始CI以PR精确HEAD为准，不用旧摘要代替。

现行文档已冻结事实的来源用不可变SHA链接；审查对象内的索引可用相对链接。历史事实基线为 [PR34文件树](https://github.com/bin0404/marketing-copy-generator/tree/13b923f56f671561e8a0181242303b70291cef84)，不得用飘动main替代受验基线。后续Issue、任务说明和交付说明引用本规范的已提交固定SHA或当前PR内版本；不复制大批私有日志。不声称一份仓库文件会自动注入所有新会话，执行任务时仍须读取引用。

## 1A. 固定报告与回传顺序

用户已决定：Codex 的交付回复以及交给 ChatGPT 的审核报告，均按以下顺序组织。先给本轮工作报告和结论，**不得在报告开头要求用户上传文件**：

1. **本轮工作报告**：完成和修改的内容、授权范围内未修改的内容；区分实际执行、模拟与只读核查。
2. **验收结论**：分别标明 PASS、FAIL、DEFERRED；适用时给精确 Commit、Git tree 和与该提交对应的 CI 证据。不得虚构不适用的 SHA 或 CI。
3. **异常与剩余风险**：保留原始失败、无法验证事项和证据边界；一次通过不等于历史失败已根治。
4. **下一步建议**：明确负责人、操作和是否需要用户批准；不得把待办写成已完成。
5. **需回传文件**：仅在必要时放在全文最后，说明文件名、实际绝对路径、上传必要性、实测大小和 SHA-256、Finder 定位／上传步骤及不需要上传的内容。GitHub 可独立取得的证据应明确其替代作用；无需回传时在末尾写“本轮无需回传文件”。

本项目优先采用 GitHub 上的版本化报告、代码和脱敏 CI 证据；GitHub 无法取得的关键证据再按授权提供独立脱敏包。本规范不自动注入 ChatGPT 的其他会话，交接时须提供此规范或明确引用；它不扩大上传、发送、付费、合并或部署授权。全局本机回传规范对 ZIP 的适用范围及用户当轮明确要求仍须同时遵守。

## 2. 每批必须随PR提交Markdown

审核文档必须包含：

- 获准范围、基线、变更文件、根因及修复前后行为；无实现修改时明确写只读核查。
- 免费测试命令、环境、结果、失败或DEFERRED项，区别本机执行、GitHub执行和历史结果复用。
- 新PR HEAD与每个CI运行对象的匹配；PR合并测试引用与实际head不同时说明，不能把旧head绿色CI记到新提交。
- 隐私和凭据检查、合成数据范围、外网拦截情况、视觉保护证据及尚未断言的暴露面。
- 可回退方式；不以reset、强推、删除历史文件作为默认回滚。
- 真实费用、商用授权、合规、安全及上线残余风险；Mock成功不等于正式系统通过。
- 缺失证据清单与获取办法；没有证据不能用文字“全部通过”补齐。

作者与Git author/committer使用李斌，保留已有邮箱；没有配置邮箱时按用户规则仅本次使用`bin@localhost`并说明，不改第三方历史署名。只提交获准内容，保护历史工区和用户未提交文件。

## 3. GitHub证据白名单与保留期

允许提供可独立复核的安全测试计数、摘要JSON、完全合成的截图、依赖审计JSON、GitHub CI任务/步骤日志、必要SHA-256清单和合成备份恢复摘要。优先复用既有免费工作流，按受影响范围选择测试。

严禁向公开仓库、Issue、PR、日志或Artifacts上传真实Cookie、token、API Key、密码、未脱敏个人信息、会话数据库、生产配置或原始真实HTTP记录。不能把“已做脱敏”当作无需检查的保证；上传前按白名单选择文件并检查具体内容，故障日志也需遵守。不得靠上传本地私密记录来绕过用户的大包限制。

当前根CI和浏览器CI的产物保留期为7天，05F CI为14天，见 [根CI](https://github.com/bin0404/marketing-copy-generator/blob/13b923f56f671561e8a0181242303b70291cef84/.github/workflows/ci.yml)、[05F CI](https://github.com/bin0404/marketing-copy-generator/blob/13b923f56f671561e8a0181242303b70291cef84/.github/workflows/05f-ci.yml)、[浏览器CI](https://github.com/bin0404/marketing-copy-generator/blob/13b923f56f671561e8a0181242303b70291cef84/.github/workflows/05f-browser.yml)。每批重新核对实际保留设置和下载可用性；日志也可能被清理。产物过期后相应独立审核证据不足，不能虚构永久留存。版本化文档中的摘要不能替代已过期的原始证据；需要时明确申请或按授权重新执行免费测试。

## 4. 四种证据等级

| 等级 | 必须如实标明 |
| --- | --- |
| ChatGPT连接GitHub独立取得／审查 | 只引用该Review明确覆盖的对象和结果；未审过的本机文件不补记为独立通过 |
| Codex报告自述 | 源码分析、操作和计数需给可复查来源；等待独立审查 |
| 仅本机执行／原始数据未提供 | 写清哪些验证GitHub无法取得、是否影响结论；按需补证 |
| 上线生产已验证 | 只有实际获准生产验收才能使用；演示、免费Mock、静态截图均不能替代 |

Issue35 时点原型 U07、U11、U26 的三项 DEFERRED 保留为历史事实；Issue37 必须以原型刷新、关联和正确日／月规则的直接证据关闭，当前状态见 [05 审计](05-local-recovery-audit.md)。不能因后端其他测试通过而改写原型结果。可复用同一精确源码树或明确未变子树的历史CI，但须记录历史head/tree、运行链接、未变范围及原因，并称“复用”，不得称本轮重跑。GitHub产物可取得不等于已由ChatGPT审查。

## 5. 本地归档与按需小包

完整ZIP可作为本机私人归档，默认不要求用户上传。若缺少本机原始截图、历史工作区哈希、临时merge commit/bundle、二进制补丁或本机独有攻击复现等关键证据，先列缺口与影响，再按主题提供单独可读、脱敏的小包，尽可能控制在5–10MB以内；更小即可，不凑体积。

每个小包有说明、来源SHA、复核步骤、文件哈希和证据等级；拆分按主题，不盲切加密包或字节分片。敏感原件留本机，不强制上传；无法脱敏时提供限制说明。仅有Mac绝对路径不代表远端审阅者能读取该文件。历史原始文件不得覆盖，缺口不能伪造。

## 6. 停止线与分工

ChatGPT独立审核产品决定及证据；GitHub管理Issue/Draft PR/CI；Codex执行本批授权代码、测试和文档；Figma本轮不施工，任何新的可见设计先获用户批准。

交付单个堆叠Draft PR后停止等待ChatGPT审核。审核发现缺陷，按用户授权补修同一PR；核心证据PASS后的下一免费工单由ChatGPT按用户授权安排，不据此自行扩大本批任务。未经单独明确授权，不合并main或PR、不部署、不启用真实认证/验证码/支付/收费供应商、不购买资源、不修改已批准Figma视觉。此前获准的单次推送不扩展为对任意分支、私有证据或外部对象的发布许可。

最新部署验收索引：[Issue #54 Sites 实操与公开准入](13-chatgpt-sites-deployment-audit.md)。实际部署与公开安全通过分别记录，不能以返回URL替代验收。

现行追加索引：[14 Sites 原生安全头与套餐权益核查](14-sites-native-security-and-cost.md)。Issue56仅文档/证据 Draft PR，当前站点保持仅所有者可见；报告与免费 CI 经 GitHub 交付，不需重复上传完整 ZIP。

最新专项索引：[15 Sites 纯静态Mock安全专项](15-sites-public-demo-risk-assessment.md)。只通过新堆叠Draft PR、精确SHA/tree和原始CI交付，不要求重复上传完整ZIP；不得将局部meta实验视为H01关闭或重新公开授权。

最新权限索引：[16 原 Sites 接管核查](16-sites-account-handoff.md)。GitHub 版本化报告和脱敏证据优先；NOT_FOUND 不表示删除，公开访问不表示编辑授权。

最新公网证据：[17 原站匿名公网验收](17-sites-anonymous-public-acceptance.md)。本机真实匿名浏览器与GitHub文档/根CI分开标注，不将功能通过覆盖H01缺口。
