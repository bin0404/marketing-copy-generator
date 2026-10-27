# 云笔工坊AI｜开发规范与测试

作者：李斌

## 日常开发边界

先读最新 Issue、指定精确 SHA、[现行方案](../current/01-current-plan.md)、[固定交付规范](../current/03-codex-delivery-standard.md) 和本手册。记录工作区、未提交文件、远端 main 与相关 PR；有历史文件则保留，在全新克隆工作。堆叠 PR 的 base 为上一层开发分支，不把累计主链差异当本批改动。只有获准范围才能修改；无权限不要切换收费供应商、改视觉、清数据库或处理旧 PR。

代码使用现有 TypeScript／React 结构与局部风格，不运行全局 format。Mac 大小写不敏感，尤其 `Studio05F.tsx` 与 `studio05f.ts` 等近似名；沿用已修复显式引用，不靠诊断专用 tsconfig 绕过原始检查。修改保护边界必须先说明影响。作者与 Git author/committer 均为李斌，保留已有邮箱；未配邮箱仅本次 `bin@localhost` 占位并披露，不改历史署名。

## 每个 PR 的手册同步规则

每次提交前在 PR 说明逐项写“已更新文件”或“无需更新及理由”，不能只勾全部通过：

1. 页面／模块／数据流变化更新 architecture；API、schema、存储键、参数变化更新 api-and-data。
2. 环境／命令／测试变化更新 quickstart、development-and-testing；安全边界、备份或运行策略变化更新 security-and-operations。
3. 用户可感知或运维变化加入 CHANGELOG 的 **Unreleased**；尚未发布不写日期版本发布条目。
4. 台账条目开始、完成、延期或取消时同步 BACKLOG，写精确证据、剩余缺口与新授权；完成后保留关闭记录，不直接删除历史。
5. 改变产品或技术取舍时追加 DECISIONS，标明替代关系；不要改写旧决定为从未发生。
6. development-history 追加 Issue、PR、完整 SHA、日期含义、审核／合并／发布状态。当前提交自身 SHA 由最终 PR 和 CI 元数据给出，避免自引用哈希循环；下轮再冻结前轮 SHA。
7. 跑 `node scripts/check-developer-docs.mjs`；选取受影响测试；逐一说明“本轮跑、复用、未执行”。随后提交 Markdown，推获准分支、创建 Draft PR，交独立审核后停止。

仓库 [PR 模板](../../.github/pull_request_template.md) 是提醒，不能自动执行以上判断。轻量检查只保证文件/相对链接/基线来源与台账结构，不证明文档语义正确，也不自动赋予合并权限。[GitHub 贡献指南说明](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/setting-guidelines-for-repository-contributors) 提供模板机制参考。

## 命令矩阵

固定 Node 24.22.0 / pnpm 10.34.7；两个项目分别安装 `--frozen-lockfile --ignore-scripts`。测试不需要真实 Key。执行时捕获退出码，失败日志也需脱敏，不用管道吞掉失败。

| 工作目录 | 命令 | 覆盖和产物 |
| --- | --- | --- |
| 根 | `pnpm test` | 根 D 14 项基线；不代表 05F |
| 根 | `pnpm typecheck`、`pnpm build` | 根配置的类型／生产构建 |
| 根 | `node scripts/check-developer-docs.mjs` | 本手册完整性与相对文件链接；JSON 标准输出 |
| 05F | `pnpm exec tsc --noEmit -p .`、`pnpm build` | 原配置前端类型／静态构建 |
| 05F | `pnpm typecheck:server`、`pnpm test:server`、`pnpm build:service` | 服务类型／156 项历史 Mock 基线／服务构建 |
| 05F | `mkdir -p evidence` 后 `node --import ./tests/register.mjs tests/regression.mjs` | 37业务用例、unit-results.json |
| 05F | `node --import ./tests/register.mjs tests/local-recovery.mjs` | 19 新增本地恢复与周期用例、local-recovery-results.json |
| 05F | `pnpm test:ci-safety` | 7 项 CI 外联／秘密边界测试 |
| 05F | `node --experimental-strip-types tests/ci-backup-counterexamples.mjs` | C07 合成不一致反例，evidence/counterexamples |
| 05F | `SOURCE_SHA=<完整当前SHA> node --experimental-strip-types tests/ci-backup-roundtrip.mjs` | 真实 CLI 免费合成备份恢复，evidence/roundtrip |
| 根／05F分别 | `pnpm audit --json` | 当时公开依赖公告，非原生代码全部 CVE 保证 |

浏览器在 05F 目录先 `pnpm exec playwright install --only-shell chromium`；Linux 依赖准备沿用 CI 的 `--with-deps`。用 `pnpm test:e2e` 启动现有编排器；它创建本地服务、注入 Mock、采集结果与合成截图。[ci-e2e.mjs](../../prototypes/05f/tests/ci-e2e.mjs) 是入口，[pr17-results-e2e.mjs](../../prototypes/05f/tests/pr17-results-e2e.mjs) 保留平台两版剪贴板覆盖。不得手动填生产 Key；原有安全工作流会清空 Key 并限制收费开关，发现外联失败应排查而不是解除保护。

## CI 与证据解释

| 工作流 | 触发／运行对象 | 原始证据 |
| --- | --- | --- |
| [Frontend CI](../../.github/workflows/ci.yml) | push、PR；PR 通常为合并测试引用 | 测试、类型、构建步骤日志；root-dependency-audit，7天 |
| [05F Prototype CI](../../.github/workflows/05f-ci.yml) | 05F／自身工作流变化，或手动；PR合并测试引用 | 05f-verification，14天；服务／业务／恢复／审计日志 |
| [05F Mock Browser E2E](../../.github/workflows/05f-browser.yml) | 05F／自身变化或手动；精确 PR head | 浏览器／剪贴板／隔离／恢复和合成 PNG，7天 |
| [Developer handbook](../../.github/workflows/developer-docs.yml) | 手册／现行索引／检查器／模板变化 | 精确 head 文档检查 JSON，7天 |

PR #38 的 **已执行历史**：业务37、恢复19、服务156、CI安全7、根14通过；浏览器97＋隔离8＋恢复8＝113，复制43，7组静态前后 PNG 字节一致。不是本批把所有测试重跑了一遍。本批结果和复用范围见 [核查报告](handbook-audit.md)。全绿不代表正式供应商质量、付费成本、认证、支付或上线合规通过。

纯文档 PR 不触发原 05F／浏览器路径过滤；应报告未触发并证明产品子树未变，再引用原精确 SHA 的 CI。产品变动则必须跑对应验证，不拿旧绿色记录替代。PR合并引用与head不一致时记录 SHA及tree是否相同。Artifact可能过期／删除；版本化摘要不能代替失效的原始日志，需说明缺口并按授权重跑免费检查。

## 静态候选门禁（Issue #41）

根目录 `node --test scripts/static-demo-audit.test.mjs` 执行原8项纯合成反例，Issue43另增2项实际环境隔离检查（共10项）；`node scripts/static-demo-readiness.mjs` 用05F已安装的固定依赖构建静态候选并运行13项浏览器检查。输出默认在 `prototypes/05f/evidence/static-readiness/`；只有 `safe-artifact/` 允许上传，private-dist和private日志留本机。Playwright准备沿用上文。

[05F Static Demo Readiness](../../.github/workflows/static-demo-readiness.yml)在精确PR head运行原始类型检查、37业务/19恢复/7安全、新门禁和原C12编排器，并比较两次独立静态构建。新增工作流不替换历史CI，不部署；上传安全摘要/合成截图/测试名日志7天。服务156项和C07完整演练若未改服务子树，可按固定规范引用PR38原CI，必须明确复用。手册原224项是PR40历史计数；新增文档链接后当前计数以本次实际JSON为准。

## 提交与回退

Issue43新增命令：先在根运行 `node scripts/static-demo-readiness.mjs`，再运行 `node scripts/static-host-readiness.mjs`。后者校验刚生成的五文件及PR42产物hash，依次运行9组HTTP请求、14项宿主浏览器验收及7组preview/host像素对照；不启动后端，不使用bypassCSP。HTTP入口是1个node:test测试、内含9组多请求，不能将分组数写成独立测试数。`prototypes/05f/evidence/static-host/safe-artifact/`是唯一宿主上传目录。原13项preview保留200 HTML反例，原C12脚本不改；[07报告](../current/07-static-host-policy-readiness.md)记录范围。

交付包含 Draft PR、完整 Commit/tree SHA、冻结到 SHA 的手册／审计入口、每个 CI run 和 artifact；敏感本机历史清单不上传。只提交白名单脱敏证据；不要让 Cookie、Key、密码、真实数据库或个人信息进入文档/日志。完整 ZIP 可留本机，不要求用户重复传包。

回退以新提交 `git revert <本批提交>` 为原则；Issue43仅测试设施／CI／文档，不涉及数据库恢复。堆叠分支撤回某层要先分析后续依赖，未经批准不改旧 PR base、强推或 reset 用户文件。恢复数据另见 [安全与运维](security-and-operations.md)。

## Issue #58 专项复测

先运行 `node scripts/static-demo-readiness.mjs`，再运行 `node --import ./prototypes/05f/tests/ci-network-guard.mjs --import ./prototypes/05f/tests/register.mjs scripts/static-demo-security.mjs`。默认离线19项，`S58_ONLINE_FONTS=true`只额外允许原Google Fonts域并执行第20项；不访问Sites。[Issue #58 纯静态 Mock 安全专项](../current/15-sites-public-demo-risk-assessment.md)说明阳性对照、有限语料和POC边界，静态CI上传safe-artifact，不修改原C12套件或产品。
