# 云笔工坊AI｜Issue #60 原 Sites 接管核查

作者：李斌｜2026-10-27｜状态：原站存在；新连接器接管 **BLOCKED**；等待 ChatGPT 独立审核。

## 核查结论

**原站没有被证明删除；本轮已在原所有者网页会话确认原项目和原网址仍存在。新账号的 Sites 连接器目前不能读取或编辑原项目，未完成接管。** 原网址：[云笔工坊AI](https://yunbi-ai-05f-demo.deepsnipe131.chatgpt.site/)。

本轮先观察到仅自己可见，稍后重新加载分享设置出现“公开”，设置页也显示“所有人可见”。用户随后明确确认“是，我刚刚手动公开了”。因此**最终观察状态为用户手动公开，不能继续报告 owner-only**。Codex 没有执行公开、恢复私有、邀请、保存版本或部署。用户的这项确认不等于 H01 已解决，也不扩展本轮接管之外的开发授权。

| 用户要求 | 当前结论与证据 |
| --- | --- |
| 原 Site 是否存在 | **存在**。管理页 URL 中精确项目 ID 与用户提供值一致；访问按钮打开精确原网址，页面实际渲染。不是仅凭同名站点判断 |
| 新 Codex 是否有编辑权限 | **当前连接无可用权限**。get_site、list_site_versions 均 NOT_FOUND；include_editable 列表完整一页，无原项目。不能将这个结果等同删除或平台完整 ACL 证明 |
| 是否同账号/工作空间 | 网页原站所有者为个人账户 Pro；当前连接器所拥有站点的 owner 邮箱与网页 owner 不同。未取得新 Codex 工作空间 ID/类型，不能伪称两边 workspace ID 已比对。没有共同工作空间证据 |
| 能否保留原网址接管 | **当前条件下未实现**。个人站点向外部邮箱分享不提供编辑能力。若已有真正共同工作空间且原资产属于该空间，才适用同空间 Can edit 流程；没有证据允许把当前个人资产直接转入该空间并保持 URL |
| 当前部署版本 | **无法确认精确版本/部署 ID/来源 SHA**。设置页不显示这些数据，版本接口无权限。历史第1版和来源映射只作为历史，不冒充本轮实时读取 |
| 当前访问权限 | 最新原所有者 UI 显示公开，用户确认手动操作；本轮只验证原所有者浏览器能够访问，没有重新进行匿名七页公网验收 |
| 费用 | 无本批购买/充值/升级/绑卡/真实收费 API；没有取得新账号计划、Sites 专属配额或账单。不能声称永久免费或已核对账单为零 |

[脱敏平台记录](../evidence/issue60/platform-observations.json)、[精确项目设置截图](../evidence/issue60/settings-project-crop.png)、[分享受众截图](../evidence/issue60/share-audience-crop.png)、[原站实际渲染](../evidence/issue60/original-site-visible.png)。截图裁掉私人侧栏/邮箱；JSON 是工具和 UI 的白名单摘录，不是平台签名审计日志。早期 owner-only 观察没有本轮独立截图；最终公开观察已有截图和用户确认。

## 授权、基线与已读审核

完整读取 [Issue60](https://github.com/bin0404/marketing-copy-generator/issues/60)、[Issue54](https://github.com/bin0404/marketing-copy-generator/issues/54)、PR55/57/59及其审核，并读取对应13/14/15报告、现行交付规范与手册。**聊天中的最新指令优先**：本轮只接管核查，后备重建必须另批；不执行 Issue 正文中较宽的建站授权。

- 文档分支 `audit/05f-sites-account-handoff`，全新隔离克隆；堆叠基线 PR59 `c0d3c316aa3fc8b1ab6188e45b8e89d2ebdf463b`，tree `01af4753fd23a9c90cfd2f29e504afc2d61032dc`。PR59 [独立审核](https://github.com/bin0404/marketing-copy-generator/pull/59#pullrequestreview-5662177374)通过限定风险评估，不等于公开安全问题全部关闭。
- 产品可信源码仍为 `a16d11f91d9073228ec2f10298a560383c4771f3`，tree `336ee76fee69eb1d6125c265e856be823b3b513f`；只读保护所有产品、字体、动画、Mock、真实服务接口及历史代码。
- 远端 main `edbaf78ae1281435ac91c5216801f64967222bc5`，没有修改；不推送旧 PR 分支。作者/提交者李斌；隔离仓库没有邮箱配置，仅本仓库使用 `bin@localhost`，不猜测真实邮箱。

[历史版本记录](../evidence/issue60/historical-version.json)保存第1版、部署和来源标识，并明确 `currentVersionVerified:false`。PR55 中 Sites 产物提交 `4083b1e32c21399ee16de4f6686a91113ef964ee` 与 GitHub 产品提交是两个对象。当前不能读取版本，故没有取得权限后的完整来源验收。

## 编辑协作条件与用户可操作步骤

官方 [Publish and share](https://learn.chatgpt.com/docs/sites/publishing-and-sharing)区分两种授权：同一工作空间的活跃成员可以被赋予编辑权限；外部邮箱或个人站点邀请只提供查看权限。公开网址和 GitHub 仓库权限都不授予 Sites 编辑权。

**当前原站是个人账户资产，不能建议“邀请新邮箱就能接管”。** 不尝试转移、改域名、重绑凭据或购买工作空间。新连接器账号和网页账号不同，足以解释为什么网页能管理而连接器仍无法读取；NOT_FOUND 的全部服务端原因未被平台确认。

仅在已有共同工作空间且原站确属该空间时，原所有者可自行执行：

1. 打开 ChatGPT → 站点 → 原站 → 分享。
2. 在添加成员区域选择该工作空间的活跃新账号成员。
3. 点击成员旁的 Can view，改为 Can edit；确认已保存。
4. 新账号打开 Sites → Shared with you，核对同一项目 ID、原 URL 和 editor 角色；Codex 再读取版本、部署、来源和受众，本轮无需发布。

这些是条件式操作说明，**没有代用户发送邀请或完成授权**。如果没有 Can edit，不要把外部 Viewer 当成 Editor；请原所有者通过官方支持咨询个人站点跨账号协作/转移是否可行并保留 URL。没有官方成功确认前保持 BLOCKED。原生桌面账号设置受工具访问限制，本轮未绕过；新账号准确工作空间类型仍需本人在账户切换器核实。

## 最低成本路径和后备方案

1. **优先保留原网址、零新增购买**：原所有者继续保有 Site；等待原账号 Codex 额度重置后，在该账号恢复维护。新账号可以在本地/GitHub 准备经过审核的代码，但原站发布仍需原所有者有效权限和额度；本轮没有提交任何产品更改，也没让别的聊天代为发布。
2. 若用户本来就有共同工作空间，按上节核实适用性；不为协作升级套餐。个人资产能否无损迁入、URL 是否保留仍 UNKNOWN，不承诺支持。
3. **后备重建仅方案**：用户另批后，在合法有资格的新账号核实0新增费用，从原产品 SHA 隔离构建，只用 [Issue54五文件清单](../evidence/issue54/source-provenance.json)中的 index.html、favicon.svg、robots.txt、JS、CSS，逐 SHA-256 核对。新 Site 必须用平台新返回 ID/URL，先私有保存、验收后按另行批准发布。保留原站，不抄原 project_id，不保证新站沿用原 URL，不同时建立重复站点。本轮未构建或创建后备站。

## 安全、额度和未验证项目

H01 仍继承 PR57/59 的原生 CSP、XFO、nosniff、Referrer-Policy 缺口/UNKNOWN。没有部署 meta POC，也没有新增 Worker。公开状态是用户操作后的事实，不是本轮安全验收结论。禁止真实资料、真实账户/AI/支付/数据库的边界继续有效；本轮未做新的七页安全回归或当前服务器头复测。

[官方 Sites FAQ](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites)本轮仍写明 Plus/Pro 当前包含托管，建站编辑计入 Codex 用量，运行/存储受共享限制。这不是当前新账号资格证明、未来免费保证或精确余额；本轮仅只读查询，未触发购买或收费供应商操作。后备部署遇费用或资格阻断即停止。

## 验证、交付与回滚

- 本轮实测：原 ID 管理页、原 URL 渲染、最新分享状态、原网页个人账户、连接器 get/list/versions 结果；没有使用新账号发布来“试权限”。
- 准备阶段保护清单脚本未处理中文文件名的 Git 转义，导致两项文件链接检查暂时失败；改用 `git ls-tree -rz` 后重新生成清单并复测，没有修改产品。
- 本地运行既有 `node scripts/check-developer-docs.mjs`；结果见 [本地文档检查](../evidence/issue60/local-docs.json)。全部非 docs 文件的 Git blob/mode、产品子树保护见 [保护记录](../evidence/issue60/protected-tree.json)。没有业务代码变化，不无必要重跑05F类型/构建/全部E2E；这些明确为 NOT_RUN，不借用旧绿灯声称重跑。
- 本分支自动执行免费 Developer handbook / 根 Frontend CI，最终精确 SHA/tree、运行对象和结论见新 Draft PR Checks。根CI不代表原 Sites 权限或安全通过；PR根任务可能用合成merge，push任务才直接测分支head。Artifacts保留7天。
- [证据清单](../evidence/issue60/MANIFEST-SHA256.json)含实际大小/哈希；无Cookie、凭据、完整邮箱、私人账单或原始账号响应。只有 docs 变化，没有 Sites 变更可回滚；报告错误用新提交更正，不强推历史。
- GitHub优先交付，无需用户重复上传完整ZIP。GitHub无法独立取得的仍是实时账号管理会话、完整版本/权限API和精确配额；截图是本轮观察证据，不能替代新账号平台授权。

下一步由 ChatGPT 独立审核。用户选择等待原账号额度恢复、核实已有共同工作空间或另批后备重建；Codex 本轮停止，不擅自创建新站、改公开受众或转移所有权。
