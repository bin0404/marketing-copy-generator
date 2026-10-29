# G-C3W｜#70–#74 主链合并前风险决策与回滚审计（Docs-only）

作者：李斌。事实核查日期：2026-10-29。基线仓库 `bin0404/marketing-copy-generator`，本轮仅整理 GitHub 可核对事实和待决定风险；不代表用户已批准合并。

## 一、本轮工作报告与精确 Git 基线

- `main`：`d10e211948513642c5ca5a794ba6182e72d6e432`，tree `5272492b2f2207ec690291596e1cdb11831e967b`，由原 `edbaf78a...` 与已合并 PR #68 HEAD `8f2a25f...` 构成合并提交。G-C3W 未修改 main。
- [#70](https://github.com/bin0404/marketing-copy-generator/pull/70)：base main，HEAD `2e1b3ac04a60210d4e6ac73cc1ca5eb0d6512833`，E01–E08 恢复诊断；Open/Draft。
- [#71](https://github.com/bin0404/marketing-copy-generator/pull/71)：base #70 HEAD，HEAD `0a1c908718f502e111b6c812d8afa6165d8c316f`，双标签/锁与持久化追踪；Open/Draft。
- [#72](https://github.com/bin0404/marketing-copy-generator/pull/72)：base #71 HEAD，HEAD `51fa72a9a2e55c69a04b3946a0c47b72d44e8451`，2秒有界观察、严格断言与负控；Open/Draft。
- [#73](https://github.com/bin0404/marketing-copy-generator/pull/73)：base #72 HEAD，HEAD `cb936bfb6f4ff26d923cadd25895141f64ba304b`，历史视觉固定诊断；Open/Draft。
- [#74](https://github.com/bin0404/marketing-copy-generator/pull/74)：base #73 HEAD，HEAD `6b18252a416f47ae0b00c524a4bc85ec7a394c93`，交付规范及风险文档；Open/Draft。

截至核查，各层相邻 base SHA 与上一层 HEAD 相符。GitHub compare：main→#74 **ahead 13、behind 0、累计 74 个文件变更**。这些是**一条连续祖先链**，不应按五份独立补丁重复复制或直接假定 GitHub 点击多层合并的状态变化。G-C3W 自身只在 #74 的独立子分支增加文档，最终提交 SHA/tree 应以该新 PR 的 GitHub 元数据为准。

## 二、技术证据与风险决策表

| ID | 项目 | 当前证据 | 尚存风险／等级 | 合并前决策 |
| --- | --- | --- | --- | --- |
| W01 | E04 跨标签保存 | [Issue #69](https://github.com/bin0404/marketing-copy-generator/issues/69)、[G-C3S 首轮 40764807035](https://github.com/bin0404/marketing-copy-generator/actions/runs/40764807035)：A 观察到 revision19/307、19个返回 ID，B 已写 revision20/308，A 随后接收存储事件。#72 在测试层实施2秒有界观察并检验20返回 ID、双标签刷新；[固定样本 40767057220](https://github.com/bin0404/marketing-copy-generator/actions/runs/40767057220) 20/20 与两项超时负控通过。 | **OPEN / 根因不完全确定**：原失败无刷新后的最终状态，不能据此断言生产零数据丢失，2秒不是产品 SLA。 | **不得关闭 #69**；如接受将测试诊断/等待逻辑合入 main，须明确这不是正式可靠性保证。 |
| W02 | 历史视觉非确定性 | [40767057101](https://github.com/bin0404/marketing-copy-generator/actions/runs/40767057101) 两次失败，分别卡在 G-B3R、G-C3R 原视觉子进程；具体差异与原因 UNKNOWN。#73 [40805286917](https://github.com/bin0404/marketing-copy-generator/actions/runs/40805286917) 原历史视觉脚本各3/3成功，七页零差异；[完整静态 40805305926](https://github.com/bin0404/marketing-copy-generator/actions/runs/40805305926) 在 #73 HEAD 完整成功。 | **KNOWN FAILURE / CAUSE UNKNOWN**：复测不证明永久稳定，跨宿主字体差异不是已证实根因。 | 原零像素断言、历史失败、截图/哈希锁定保留；如再失败捕获路由、像素、bbox、最大通道差及环境。 |
| W03 | 新文档提交的测试边界 | #74 HEAD 的 [开发者手册 CI 40809658194](https://github.com/bin0404/marketing-copy-generator/actions/runs/40809658194) 416/416、[根前端 40809658027](https://github.com/bin0404/marketing-copy-generator/actions/runs/40809658027) 14/14 及 CSS SHA 守卫通过。 | **DEFERRED**：#74 为 Docs-only，未在其同 SHA 重跑完整05F浏览器/静态；#73 的完整静态成功属**复用既有证据**，不是 #74 的新 CI。 | 下一次若建立新的完整整合候选，按其精确 HEAD 重新绑定需运行的 CI；不得将旧 head 的绿色状态冒称当前。 |
| W04 | 合并权限与规则 | GitHub 当前 main/PR refs 可读；尝试读取 `branches/main/protection` 返回 HTTP403（integration 权限不足），读取 rulesets 返回 HTTP403（仓库套餐/私有仓库功能受限）。 | **UNKNOWN / 实施阻断**：无法确认保护规则、审批权限和历史 Draft 变化方式。 | 实际合并前由获授权人员通过可用 GitHub UI/管理员记录复核权限、合并选项和规则；不得推断规则已关闭或无需审核。 |
| W05 | 公网静态站点 H01 | [匿名验收](17-sites-anonymous-public-acceptance.md) 记录当时 CSP、X-Frame-Options、X-Content-Type-Options nosniff、Referrer-Policy 四项响应头缺失。 | **OPEN / 公开发布阻断**：当前 Sites 实时部署版本、权限与响应头未经本轮复测；本地 CSP 不能代替线上防护。 | 合并 PR 不等于 Sites 部署；公开静态演示风险需用户另行决策，正式 SaaS 严禁据 Mock 通过就放行。 |
| W06 | 浏览器／文件资源 | 已有 Chromium 自动化和 B08 单版本 TXT/PNG/JPEG/STORE ZIP 的限定验收。 | **DEFERRED**：Chrome/Safari/Edge 真机、完整 Firefox 桌面、ZIP **精确 32 MiB** 上限、低内存/长期 RSS 回落、完整字体与动画、真实托管 Worker。 | 不把已验的合成 near-limit 与桌面单环境等同于全端生产验收；上线目标单独补测。 |
| W07 | 正式 SaaS 基础能力 | 当前主要是合成静态 Mock 与既有免费测试。 | **OPEN**：真实认证/找回、支付、权限隔离、付费 AI 质量/许可/成本、生产持久化/备份、隐私/适用合规没有全套生产级验收。 | 不调用收费 API、不开通正式付费或对外宣称生产。B07 Excel 继续暂缓。 |
| W08 | 文档/本机规则生效 | #74 新增[固定回传顺序](03-codex-delivery-standard.md)，[PR #74 独立审核 COMMENT](https://github.com/bin0404/marketing-copy-generator/pull/74#pullrequestreview-5692378968) 覆盖仓库文档。 | **DEFERRED**：全局 Codex 本机规则在其他会话/项目中的实际加载状态与私有历史提交未经 GitHub 证实；不代表 ChatGPT 自动读取本机规则。 | 任务交接时显式引用规范及精确提交；如需验本机生效，独立授权再检。 |

## 三、整合候选方案与回滚预案（尚未批准实施）

**初步建议：保留祖先历史的单一面向 main 整合 Draft PR**，将 #70–#74（含本 G-C3W 文档审计）作为一份累积候选评审，避免重复复制五层提交。不自动更改 #70–#74 原 head/base、不逐层点击 GitHub 合并、不使用 squash 导致难以追溯旧提交，具体方式仍待用户单独批准。

1. **冻结**：整合前重读 main、#70–#74、最终 G-C3W HEAD/tree、Issue #69、CI 状态；任何 SHA 漂移都停止引用旧结果。
2. **隔离预演**：从最新 main 和最终候选做本地合并模拟，生成精确 merge tree；复核累计74+文件清单（G-C3W 文档后可能增加）、根 D CSS 字节校验、05F mock/浏览器/静态与文档。若测试不全通过，保留 FAIL 和跳过项。
3. **权限核查**：由有权限的人员核实合并方式、受保护分支/规则集、审查权限和历史 stacked Draft 状态的预期变化；当前连接器403，不视为已满足。
4. **整合许可独立决策**：用户须分别明确同意拟合并的精确分支/HEAD、对 W01/W02 遗留测试风险的接受边界、合并方式与回滚方案。**仅允许准备整合 PR 不等于允许实际合并。**
5. **回滚**：记录合并前 main SHA/tree、合并提交的父提交和产物哈希。若正式采用普通 merge commit，应先在隔离分支预演 `git revert -m 1 <merge-sha>` 并验证恢复到预期内容树；如采用其他策略，须先独立设计相应回滚。不得默认强推/reset/删除历史分支；静态部署与数据恢复另有回滚手续，Git revert 不自动恢复生产数据。

## 四、当前判定与下一步

**本轮 G-C3W 是文档/整合决策审计，不是整合的最终 GO。** 在现有证据下，**可以申请**下一阶段的隔离模拟整合和单一 Draft 候选审批，但 **NO-GO 于直接合并 main 或网站发布**，主要技术原因是 #69 未关闭、历史视觉偶发机制 UNKNOWN、main 规则权限不可核验及生产/托管缺口。是否接受开发测试范围内的剩余风险，必须由用户明确决定。

后续所有报告按[固定回传规范](03-codex-delivery-standard.md)顺序：本轮工作报告→验收结论→异常与风险→下一步→必要回传文件最后。若 GitHub 能提供足够证据，则“本轮无需回传文件”。
