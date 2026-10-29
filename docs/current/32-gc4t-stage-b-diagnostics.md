# G-C4T：main 浏览器首次失败诊断

作者：李斌

## 事实与边界

- main 基线 `79c7d58fcbf7af14895792ba27a74090b235bc14`，tree `140c8d19e471e0227d22d238c0be515e7c098964`；[Issue #80](https://github.com/bin0404/marketing-copy-generator/issues/80) 与 [首次 FAIL 40827401302](https://github.com/bin0404/marketing-copy-generator/actions/runs/40827401302) 保留。原 run 未重试。
- 原运行中 `ci-e2e.mjs` 的 `run` 将子进程 stdout/stderr 写入 runner 的私有 `private-raw/stage-b-e2e.log`；`stage-b-e2e.mjs` 的 `finally` 将包括错误原文及网络记录的 `e2e-results.json` 写入同一私有范围。上传步骤仅上传合成截图和脱敏计数，未上传原日志或原始结果。Issue #80 已确认原截图无法定位断言。因此原失败的 B 编号、具体断言、异常类型和根因均 **UNKNOWN**；退出码 1 是已知事实。
- 本机历史目录的局部检查未找到这次 GitHub runner 的原始日志。截图及已完成的 B 项只能提供弱线索，不能倒推失败编号。不能把它归因于 #69、测试时序、环境或业务缺陷。

## 最小诊断改动

每次 `check` 将 B 编号、PASS/FAIL、受限错误类型、允许的测试文件相对行列、耗时写入 `safe-diagnostics.json`；仅在失败时把该安全对象写入 stderr。驱动的 `finally` 复制安全文件至既有上传目录。原始错误、输入、网络记录、会话、令牌和存储内容仍不上传。异常消息不参与安全输出；`OtherError` 不输出任意错误类名。原断言、等待、失败抛出和截图均不变。若错误发生在 `check` 外，不能保证得到 B 编号；runner 硬终止可能不执行 finally。

`stage-b-diagnostic.test.mjs` 使用合成秘密验证白名单与脱敏，并纳入现有 CI 安全测试。该改动只辅助未来失败定位，不能恢复首次失败的原始日志。

## 固定样本与结果

执行前固定 3 次，每次从独立临时 Mock harness 启动完整 stage-b 合成套件，无重试、无改断言：macOS Darwin 25.6.0 arm64，Node 24.22.0，Playwright 1.64.1，Chromium headless 156.0.8078.4；服务构建和进程使用本地网络限制与免费 Mock，未配置密钥。三次退出码分别 0/0/0，各 24/24 PASS；B 项累计耗时分别为 71720/71306/69307 ms。逐项脱敏计数和耗时：[1](../developer/evidence/gc4t/local-run-1.json)、[2](../developer/evidence/gc4t/local-run-2.json)、[3](../developer/evidence/gc4t/local-run-3.json)。这些是不同于首次 Ubuntu CI 的本地样本，不能视为复现或证明根因。

单元及 CI 安全检查共 9 项通过；服务模式生产构建通过，有既有大包警告。原 GitHub 运行的 ZIP 步骤 SKIPPED，非功能失败或通过；其他四项 main 验收依停止线未启动。Issue #69/#80 保持 Open。没有执行部署、收费调用或业务修改。

本机原始终端输出：[安全测试](../developer/evidence/gc4t/ci-safety.log)、[服务构建](../developer/evidence/gc4t/service-build.log)，两命令退出码均为 0。第一次推送的中间提交 `55b93f8329a95be1ddebf4c724c1f747d56983bd` 自动触发 [前端](https://github.com/bin0404/marketing-copy-generator/actions/runs/40829265515)、[手册](https://github.com/bin0404/marketing-copy-generator/actions/runs/40829265531) 和 [05F Prototype](https://github.com/bin0404/marketing-copy-generator/actions/runs/40829265620) CI，均通过；这些运行绑定中间提交，不是 PR 最终 HEAD 的 CI。

创建 PR 时，现有静态演示工作流的路径过滤会因 05F 测试变更自动触发，违反本轮不启动其余四项的停止线。为避免修改工作流，PR 的最终提交采用 GitHub 官方的 `[skip ci]` 指令，跳过此 PR 的 push/pull_request 事件自动工作流；因此 PR 的 GitHub CI 不作为本轮 PASS。相关检查可能显示 Pending，后续是否启动由用户明确授权。原 main 失败记录及工作流文件均不改动。

## 后续建议与回滚

ChatGPT 复核脱敏诊断是否充分及有限样本边界，再决定是否批准在匹配 Ubuntu 环境进行有次数上限的专项复现。不要自动重跑旧失败；测试时序、环境问题、真实缺陷三者均 UNKNOWN。若需撤销本诊断，用独立 revert 提交撤销此 PR 的测试与文档变更，不改写 main 历史。历史视觉、H01、浏览器和资源未完成风险继续保留；本报告不构成合并、上线或关闭工单批准。
