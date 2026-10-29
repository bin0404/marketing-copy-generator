# G-C3V｜交付规范与 PR #70–#73 整合风险

作者：李斌。核查基线：main `d10e211948513642c5ca5a794ba6182e72d6e432`；PR #73 `cb936bfb6f4ff26d923cadd25895141f64ba304b`。本批只整理文档，未合并、部署或改变产品。

## 用户确认的报告顺序

交付按[固定规范](03-codex-delivery-standard.md)依次写本轮工作报告、验收结论、异常与风险、下一步建议；需要回传的文件仅放在最后，无需回传写明“本轮无需回传文件”。项目优先使用 GitHub 可复查证据，不据此自动上传私人资料或绕过本机适用的回传规定。

## 精确依赖与现状

核查时四个 PR 均 Open/Draft、未合并。base、HEAD 形成连续堆叠：

| PR | base | HEAD | 范围及边界 |
| --- | --- | --- | --- |
| [#70](https://github.com/bin0404/marketing-copy-generator/pull/70) | main `d10e211948513642c5ca5a794ba6182e72d6e432` | `2e1b3ac04a60210d4e6ac73cc1ca5eb0d6512833` | 恢复回归脱敏诊断；E04 的 307 条曾复现，不能用后来成功掩盖。 |
| [#71](https://github.com/bin0404/marketing-copy-generator/pull/71) | #70 HEAD | `0a1c908718f502e111b6c812d8afa6165d8c316f` | 合成双标签锁和版本追踪；一次现象支持读取早于跨标签传播，但未验证该失败样本刷新后最终状态。 |
| [#72](https://github.com/bin0404/marketing-copy-generator/pull/72) | #71 HEAD | `51fa72a9a2e55c69a04b3946a0c47b72d44e8451` | E04 测试最多等 2 秒、严格核对 308 条和 20 ID，含阻断读取/删除记录负控；非产品同步时限承诺。 |
| [#73](https://github.com/bin0404/marketing-copy-generator/pull/73) | #72 HEAD | `cb936bfb6f4ff26d923cadd25895141f64ba304b` | 两历史提交的原视觉脚本固定样本与脱敏证据；不改历史零像素断言。 |

阶段 G-C3U [独立审核](https://github.com/bin0404/marketing-copy-generator/pull/73#pullrequestreview-5692179973)为限定范围 CONDITIONAL PASS，COMMENT 不是合并批准。[最终完整静态 CI 40805305926](https://github.com/bin0404/marketing-copy-generator/actions/runs/40805305926) 对 #73 精确 HEAD 成功；[历史视觉固定样本 40805286917](https://github.com/bin0404/marketing-copy-generator/actions/runs/40805286917) 在 Linux 对两基线各 3/3、七页零差异。历史 [40767057101](https://github.com/bin0404/marketing-copy-generator/actions/runs/40767057101) 两次失败仍有效：分别停于 G-B3R、G-C3R 视觉子进程，原失败页面、差异像素和触发原因 UNKNOWN；一次 CI 成功不是偶发问题已根治。详见 [G-C3U 记录](26-gc3u-historical-visual-audit.md)。

## 未解决事项

- **Issue #69 OPEN：**G-C3T 的等待和两个负控验证当前测试的有界最终状态要求，不证明每次历史失败同因或生产数据零丢失。等待观察范围、无重试/额外写入与超时失败不得放松。详见 [G-C3R](23-gc3r-recovery-audit.md)、[G-C3S](24-gc3s-e04-trace.md)、[G-C3T](25-gc3t-convergence-audit.md)。
- **合并后首次浏览器失败 UNKNOWN：**[Issue #80](https://github.com/bin0404/marketing-copy-generator/issues/80) 与 #69 分开处理；[首次运行 40827401302](https://github.com/bin0404/marketing-copy-generator/actions/runs/40827401302) 的 stage-b 子进程退出 1，原始失败细节未上传，B 编号及原因未确认。三次 macOS、三次 Ubuntu 容器和三次 GitHub 托管 Ubuntu 限定样本通过均不能覆盖原失败，完整验收仍未完成。详见 [G-C4T/G-C4U/G-C4V 诊断](32-gc4t-stage-b-diagnostics.md)。
- **历史视觉 UNKNOWN：**如再次失败，保留当次原图、页面、差异像素、最大通道差、坐标、浏览器/字体和退出码；不跳过历史基线，不提高容差。
- **公开与生产：**Sites H01 安全响应头缺口尚未关闭；历史匿名 Mock 通过不等于正式 SaaS、认证、支付或收费 AI 准入。当前线上权限和实际部署版本须在任何后续获准操作时重验。
- **DEFERRED：**Chrome、Safari、Edge 真机覆盖、ZIP 精确 32 MiB 边界、低内存和长期内存回落；B07 Excel 暂缓。GitHub artifact 有保留期限，过期后不能将摘要冒充原始证据。

## 未来整合前提及可回滚方案

1. 由 ChatGPT 独立审核各层和本报告；重新核对远端 main、每层 PR HEAD/base、Git tree 与实际 CI，包括本批文档提交。状态变化须重新分析。检查分支保护、规则及 GitHub 对历史堆叠 PR 状态的实际影响；不可预设已授权或会自动保留原状态。
2. 按最终批准范围评估逐层整合或保留完整祖先历史的整体整合；复核累计差异和避免重复提交。不能仅凭当前表格自动执行，正式合并须用户另行明确批准。
3. 合并前记录 main SHA/tree、各头提交、合并方式、父提交、测试和未解决风险；先在隔离环境验证以新 revert 提交撤销的内容树和业务回归，不以强推或 reset 改写 main 历史。
4. 多层合并时按实际合并提交和依赖逆序制定回滚；文档、测试和业务之间可能存在依赖，须在隔离环境验证，不能假设直接逐条 revert 一定成功。站点部署与数据回滚独立制定并需单独批准。

本报告不是合并或上线授权。停止等待 ChatGPT 审核；当前阶段不合并 main 或历史 Draft PR、不部署、不调用收费 API。
