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

## G-C4U 增量验证

以 PR #81 原 HEAD `416eb8d59f4a61b941e23c2a91eed8ab9e81f081` 在独立 worktree 执行。修正 `gc4t/service-build.log` 一处行尾空格；这是对上轮日志副本的格式规范化，不再声称该副本字节不变。对 main 基线的 `git diff --check` 通过。

Ubuntu 24.04.5 容器运行于 Apple silicon Mac 的 Docker Desktop，通过 x86-64 模拟执行，不是 GitHub 托管 Runner。固定 Node 24.22.0、pnpm 10.34.7、Playwright 1.64.1、Chromium headless 156.0.8078.4；[环境记录](../developer/evidence/gc4u/preflight-versions.txt)、[容器构建文件](../developer/evidence/gc4u/Dockerfile)、[预定三轮脚本](../developer/evidence/gc4u/run.sh)。Playwright 官方镜像 digest `sha256:47b510dd9230bf0b9bfc9b20102241e577ea7a99334ab4c3ca19f19770e9b8ea`；官方 Node 镜像 digest `sha256:91acba91b842bec0bf7ea6f5e09c644c7ccad72c4996ed9616d861d1c7cd60d4`。`prototypes/05f/pnpm-lock.yaml` SHA-256 `8112e963d6bd1dd08ef4a56ea3b46a17aadc2f241512f7213ad48584f8638c78`。

容器依赖安装使用冻结锁文件；服务构建和测试阶段 Docker `--network none`、本地 Mock、零预算和 Node 网络保护。仅执行 stage-b，预设最多 3 轮、失败即停；三轮退出码均为 0，各 24/24 PASS，累计 B 项耗时分别 76810、76647、76575 ms。[逐轮脱敏记录 1](../developer/evidence/gc4u/run-1.json)、[2](../developer/evidence/gc4u/run-2.json)、[3](../developer/evidence/gc4u/run-3.json)。首次环境检查中浏览器可执行文件路径写错，输出 `not found`；该脚本未设 `-e`，随后构建成功，不能将整个首次检查记为全通过。[首次检查的格式规范化副本](../developer/evidence/gc4u/preflight-first-normalized.txt)保留该异常；后续独立版本检查用正确路径成功。原始本地日志不上传。

**结论：Ubuntu 容器限定样本未复现。**首次 main FAIL 的 B 编号及根因仍 UNKNOWN；与时序、环境或真实产品缺陷的关联均未证实。没有运行另外四项专项或重试原 GitHub 失败。PR #81 仍需独立复审，不以本轮结果关闭 Issue #69/#80 或视作上线、合并批准。

## G-C4V 托管 Runner 限定验证

从 PR #81 精确 HEAD `f2027d4c2d5f28c48f67c51fd8a611a96d97a9f8` 建立独立分支 `diagnose/g-c4v-hosted-stage-b`，不创建 PR。新增仅该分支 push 且仅工作流文件变化时触发的 [定向工作流](../../.github/workflows/05f-gc4v-stage-b.yml)，不修改既有四项专项的触发规则。首次运行 [40834225345](https://github.com/bin0404/marketing-copy-generator/actions/runs/40834225345) 精确提交 `aff9d3e417393d1b770e92b2b3f7c200d6f740d3`、tree `7b033f82d5378465e04894a14c4634aadd70eca9`，结果 success；[安全产物](https://github.com/bin0404/marketing-copy-generator/actions/runs/40834225345/artifacts/12879553140)保留期 14 天。

真实 GitHub `ubuntu-24.04` 托管 Runner、Linux x86-64，Node 24.22.0、pnpm 10.34.7、Playwright 1.64.1、Chromium 156.0.8078.4；固定依赖安装和服务模式构建成功。只运行 `stage-b-e2e`，预先限定最多三次、首次失败立即停止，合成 Mock、无真实密钥、预算为 0，Node 网络守卫限制环回连接。三次均退出 0，各 24/24 PASS；B 项累计耗时 79133、75991、74678 ms。逐轮脱敏记录及版本信息以 Git 版本保存于 [gc4v 证据目录](../developer/evidence/gc4v/)，并在 GitHub Actions 产物中保留；私有原始日志与截图不上传。

**结论：GitHub 托管 Ubuntu 限定样本未复现。**原 main 首次失败的具体 B 编号、断言和根因仍 UNKNOWN，不能归因于环境、时序或产品缺陷，也不能将三次成功当作历史失败已解决。其他四项专项未启动，#69/#80 保持 Open。Push 自动触发的 [Frontend CI 40834225348](https://github.com/bin0404/marketing-copy-generator/actions/runs/40834225348) 绑定相同测试提交并通过；它不替代本次定向证据。后续仅文档及脱敏证据提交使用 `[skip ci]`，因此该文档 HEAD 与受测 SHA 不同，未再次执行定向工作流。
