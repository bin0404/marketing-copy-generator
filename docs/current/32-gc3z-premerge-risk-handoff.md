# G-C3Z｜最终整合前异常、剩余风险与交接（仅文档）

作者：李斌。核查日期：2026-10-29。当前阶段：**整合准备；尚未取得面向 main 的整合 Draft PR 创建授权**。本报告只把上一批本地 G-C3X/G-C3Y 证据转为 GitHub 可见风险和交接记录，不是远端代码候选、线上发布或合并批准。

## 一、本轮工作报告与 GitHub 基线

- main：`d10e211948513642c5ca5a794ba6182e72d6e432`；其 Git tree `5272492b2f2207ec690291596e1cdb11831e967b`。
- 已存在的 #70→#71→#72→#73→#74→#75 全部 Open/Draft，逐层 base SHA 对应上层 HEAD。#75：`194a5eb9765d1dc42718a07c327d8a0df6e8a386`，tree `506e400577e97ba3a682ea39200c24d2d2749198`；main→#75 ahead16/behind0，76文件（67新增、9修改、0删除），产品 `src`、`public`、`prototypes/05f/src`、`server` 未发生变化。
- G-C3X 本地脱敏审核包 `GC3X-integration-audit.zip` 已由 ChatGPT 在前轮限定审核；报告中的模拟普通 merge tree 等于 #75，`revert -m 1` 后的内容 tree 等于 main。完整本地 Git bundle 重放受审核环境缺少前置对象限制，**不把该结果冒称为 GitHub CI 或未来正式合并的回滚保证**。
- G-C3Y 本地候选：`f79b0ae53a5ad881188b307207a66bc5b440b971`，tree `f554b02a4be96c9ded9ca8822c6db091340b78c7`，以 #75 为父提交；其原始本地材料声称 main→候选为17提交/81文件且仅新文档，不改05F产品子树。候选**未推送 GitHub，不能通过 GitHub Actions 验证该 SHA**。本轮文档分支只记录这些有边界的事实，并不冒充该原始 Git 提交。
- 本轮变更仅为开发者手册、排障指引及本报告；没有调整业务逻辑、会员权益、供应商、视觉、原CI阈值或旧分支。

## 二、异常与剩余风险（合并前必须逐条说明）

| 风险 | 证据和真实状态 | 合并或发布停止条件 |
| --- | --- | --- |
| **Z01 / E04 307→308 双标签观测** | [Issue #69](https://github.com/bin0404/marketing-copy-generator/issues/69) **Open**。G-C3R 曾复现20个操作都成功、A初读307；G-C3S追踪显示B已写revision20/308、A初读revision19/307且之后收到storage事件。历史失败当次没有双标签刷新后的最终记录证据。G-C3T 2秒有界测试等待、20ID持续命中与两个超时负控在限定范围通过。 | 原因仍不能概括全部历史失败；有界观察不是生产同步 SLA。不删除FAIL，不自动重试或延长容差；若等待后仍307/缺ID，转产品持久化专项。关闭Issue须单独证据与审核。 |
| **Z02 / 历史视觉子进程失败** | [run 40767057101](https://github.com/bin0404/marketing-copy-generator/actions/runs/40767057101) 两次不同历史基线视觉 FAIL，具体失败路由、像素、触发原因 **UNKNOWN**。后续 [run 40805286917](https://github.com/bin0404/marketing-copy-generator/actions/runs/40805286917) 6/6零差异；[#73完整静态 run 40805305926](https://github.com/bin0404/marketing-copy-generator/actions/runs/40805305926) 对 #73 SHA SUCCESS。 | 不以单次通过取消历史失败、重设像素阈值或跳过基线。重现时必须保留两侧PNG/哈希、bbox、最大通道差、字体/环境及退出码。 |
| **Z03 / 本地预演执行错误** | G-C3X 首次业务测试通过37项断言，但写入证据文件时 `ENOENT` 导致进程 FAIL；创建 `evidence/` 目录后独立重跑37/37 PASS。两次独立构建 diff 命令配置错误，第三次成功。原错误须与真正业务缺陷区分但不得抹去。 | 任何最终候选必须先检查输出目录/工作目录和命令实际退出码，保存首次错误及最终独立diff原始证据，不可“自动跑到绿”。 |
| **Z04 / 远端 CI 与合并规则** | #75 文档与根前端 CI 成功，但 **G-C3Y 未推送**，无对应GitHub CI；前期完整静态成功绑定 #73 HEAD 而非新候选。分支基础信息 `protected:false`，GitHub `branches/main/protection` 及 rulesets 读取 **HTTP403**。 | 创建/合并前核实权限、规则、当前main和目标SHA，重新运行最终远端候选适用的免费 CI。403不等于无规则；若无法核实，合并保持 STOP。 |
| **Z05 / Sites H01 公网安全头** | 原匿名公网验收发现 CSP、X-Frame-Options、X-Content-Type-Options nosniff、Referrer-Policy 未达到准入要求；此轮未重新验证线上版本、权限与响应。 | 不将本地静态安全通过当成公网站点安全通过；正式部署/公开必须单独授权和真实目标复验。 |
| **Z06 / 资源、浏览器、Worker与字体** | Chrome/Safari/Edge 真机矩阵、ZIP**精确32MiB**边界、低内存与长期RSS回落、Worker内部取消、真实在线字体/动效均 **DEFERRED**。已有Mock ZIP 0/1/9验证与取消Worker对象测试不覆盖全部行为。 | 按批准目标另行执行边界、真机、资源验收；不冒称全端生产支持。 |
| **Z07 / 正式 SaaS 与 B07** | 真实认证和找回、支付、真实模型服务商 DeepSeek/APIMart 费率/授权、生产安全备份与隐私/合规未完成正式上线验收。B07 Excel 继续暂缓。 | 禁止开启收费 API、真实支付、正式用户权限或采购；Mock CI不等于生产准入。 |

## 三、准备完成与待审批事项

1. **可做**：独立审查 G-C3X/G-C3Y 本地证据和本风险报告，复核连续祖先链、当前 main/head、累计差异和模拟回滚原则。形成一份最终面向main的**Draft PR草案**和需复跑测试清单。
2. **仍待单独明确批准**：推送未上云的 G-C3Y 最终候选或重新制作等价远端候选，以及**创建面向main的整合 Draft PR**；不能用一个“下一步”的模糊表述替代先前规定的单独授权。
3. **更严格的后续停止线**：真正合并 main、处理旧Draft状态、部署 Sites、开通付费、关闭 Issue #69，必须分别取得明确授权与新证据。
4. **回滚**：如果未来采用普通 merge commit，在隔离工作树对**未来实际合并方式**预演 `git revert -m 1` 并核对恢复的 Git tree 和免费回归；不得以 reset/强推替代，不得假定站点与用户数据随代码自动回滚。

## 四、交付格式

按 [Codex固定交付规范](03-codex-delivery-standard.md) 顺序：工作报告、验收结论、异常与风险、下一步建议；仅有必要时在最后列需回传文件。**本轮无需回传文件**，本文件是可直接审阅的GitHub风险摘要；原始本地G-C3Y bundle/私有原件未上云，不声称已在GitHub独立验过其全部内容。
