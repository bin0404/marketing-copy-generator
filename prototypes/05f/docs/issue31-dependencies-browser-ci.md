# Issue #31：C11 依赖安全与 C12 浏览器持续集成

作者：李斌

日期：2026-10-26

精确基线：PR #30 `606bf8e7abc116162c195aed6023115a5f944b6c`，tree `6c151afdd662081b81a77da82cfed57a028d70dc`。独立分支 `fix/05f-dependency-browser-ci`，堆叠基分支 `fix/05f-consistent-backup`。最终提交、GitHub 实际运行记录和证据 ZIP 校验放在交付报告，避免提交内自引用 SHA。

## 变更范围

根项目与 05F 的 Vite 从 8.0.5 升至精确固定的 8.1.6，锁文件随其必要传递依赖更新。没有升级 React、Tailwind、sharp、会员策略或业务源码。05F 新增精确固定的 Playwright 1.64.1，仅用于开发测试。其配套 Chromium revision 为 1248（156.0.8078.4），GitHub 使用官方无界面 Chromium；本机复用已有 Chrome for Testing，不反复下载浏览器。版本不同的平台截图不能互称零差异。

Node.js 统一为 24.22.0、pnpm 为 10.34.7，写入两个 package.json、05F 的 `.mise.toml` 和三个工作流。`@types/node` 保持原 22.19.17，未为无关类型升级扩大范围；现有生产 API 没有变更。Actions 的 checkout/setup-node/upload-artifact 使用已提供 Node 24 运行时的 v6，浏览器缓存使用 cache v5；移除仍使用 Node 20 的 pnpm/action-setup，改为安装固定 pnpm。工作流版本变化须由实际 GitHub 执行结果验证，不能只以配置存在宣称成功。

全部已有 `src/`、`public/`、05F `server/`、Vite 配置、HTML 保持字节一致，包括 C01/C03/C05/C06/C07 与延期正式认证/支付。测试驱动只调整两份演示测试的构建路径可配置性、三套测试的浏览器请求限制，并新增 CI（Continuous Integration，持续集成）驱动、隔离检查和证据收集。E2E（End-to-End，端到端）复用原有六套真实浏览器测试。

## C11：公告、条件和修复

在新隔离克隆分别执行 `pnpm audit --json`。两份旧锁文件各报告同一组 7 条公告（2 high、4 moderate、1 low），合计仍只有 7 个不同公告。原始 JSON 保留完整依赖路径、版本范围与公告信息；`audit-summary.json` 记录抓取 UTC 时间。本次不使用 `--prod`、严重度筛选、忽略列表或 `continue-on-error` 隐藏发现。

| 公告 | 主要条件与本项目判断 | 最低修复范围 |
| --- | --- | --- |
| [GHSA-v6wh-96g9-6wx3](https://github.com/advisories/GHSA-v6wh-96g9-6wx3) | Windows 编辑器启动路径可触发 UNC/NTLM 凭据泄露；非本机 Mac/Linux 静态 bundle 漏洞，仍升级开发工具 | Vite 8.0.16 |
| [GHSA-fx2h-pf6j-xcff](https://github.com/advisories/GHSA-fx2h-pf6j-xcff) | Windows/NTFS 特殊路径绕过开发服务器文件拒绝规则；本轮不在 Windows 复现 | Vite 8.0.16 |
| [GHSA-698v-4r3x-3vcv](https://github.com/advisories/GHSA-698v-4r3x-3vcv) | Windows 编辑器参数的百分号转义与攻击者可控文件/环境组合；不能推断 Mac 同样可利用 | Vite 8.1.6 |
| [GHSA-r825-w8mm-5pxw](https://github.com/advisories/GHSA-r825-w8mm-5pxw) | 编辑器把路径解释为命令选项；公告对 Vite 的具体影响条件包含 WSL | Vite 8.1.6 |
| [GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm) | Windows 路径存在性绕过，可能与编辑器命令问题组合 | Vite 8.1.6 |
| [GHSA-9jrq-w75r-8gcw](https://github.com/advisories/GHSA-9jrq-w75r-8gcw) | 自定义开发中间件将未处理 URL 交给 transformIndexHtml，且含内联模块；05F 存在 Figma 自定义路由，但路由有固定路径检查，未证明当前路由可利用，不以此忽略公告 | Vite 8.1.6 |
| [GHSA-rq7h-c2jc-7f22](https://github.com/advisories/GHSA-rq7h-c2jc-7f22) | 非 Windows 开发服务器公开可达，项目导入路径碰巧对应主机敏感路径；Mac/Linux 条件风险，已升级 | Vite 8.1.6 |

上述范围来自实际审计及官方公告。选择 8.1.6 是覆盖全部公告的最低共同修复分支版本，没有直接选择更高的 8.3.5。升级后的两份审计均为零公告；这只表示所查时间的公告数据库未报告当前锁文件，不代表不存在未知漏洞。

Vite 位于开发依赖，不能把这些公告描述成正式服务端 API 已被利用。另一方面，05F 的 Figma 原开发配置默认可监听 `0.0.0.0`，本批保护该已确认配置，不擅自修改；禁止将开发服务器当生产站点公开。本轮 E2E 使用仅监听 127.0.0.1 的合成服务，不启动该开发服务器。

## sharp/libvips 原生组件与许可

继续使用已审核的 sharp 0.35.5，Mac 原生包 `@img/sharp-libvips-darwin-arm64` 1.3.4、libvips 8.18.7。`tests/ci-native-notices.mjs` 在 Mac 和 Linux 各读取实际安装版本、原生平台包元数据及上游许可原文；Linux 是否完成以 GitHub 真实日志为准。没有复制原生二进制进产品源码。

已补充核对的上游公告：

| 公告/组件 | 上游修复依据 | 当前版本结论 |
| --- | --- | --- |
| [GHSA-wq5f-xc86-pv6w / librsvg](https://github.com/lovell/sharp/security/advisories/GHSA-wq5f-xc86-pv6w) | sharp ≥0.35.5，librsvg 2.63.2 | 当前已在该修复范围 |
| [GHSA-rgj7-g3m4-5g8c / libheif](https://github.com/lovell/sharp/security/advisories/GHSA-rgj7-g3m4-5g8c) | sharp ≥0.35.4，libheif ≥1.23.2 | 当前 libheif 1.23.5 |
| [GHSA-f88m-g3jw-g9cj / libvips](https://github.com/lovell/sharp/security/advisories/GHSA-f88m-g3jw-g9cj) | sharp ≥0.35.0；公告建议 libvips 8.18.3 | 当前 libvips 8.18.7 |
| [GHSA-h27h-jf9v-m8rg](https://github.com/libvips/libvips/security/advisories/GHSA-h27h-jf9v-m8rg) | libvips ≥8.18.3，特定 JPEG gain-map 放大/重编码链路 | 当前版本不在影响范围 |
| [GHSA-9rwc-f68v-4482](https://github.com/libvips/libvips/security/advisories/GHSA-9rwc-f68v-4482) | libvips ≥8.18.3，特制多通道 TIFF | 当前版本不在影响范围 |

完整组件版本对照 [sharp-libvips v1.3.4 发布清单](https://github.com/lovell/sharp-libvips/releases/tag/v1.3.4)。保留 libpng、libwebp、libheif、librsvg 等全部实际打包组件的版本清单，而非仅报告 sharp 一行。npm audit 不能完整覆盖嵌入二进制的所有 C/C++/Rust CVE；上述核对不是全量原生漏洞扫描认证。仍需上线前持续关注上游、安全编译、资源隔离与真实容量。参考 [sharp 安全说明](https://sharp.pixelplumbing.com/security/)，本批不改已验收图片解码或部署环境。

许可记录保留第三方作者，不改署名。Vite 为 MIT，Playwright 为 Apache-2.0；sharp 与其原生组合包含各自及多种第三方许可，原生包声明 LGPL-3.0-or-later。证据中保留 sharp LICENSE、原生 README 许可表、Playwright LICENSE/ThirdPartyNotices 原文与哈希。公开二进制再分发、源代码提供等合规要求须在正式交付前另行核查，本轮不宣称商用授权完成。

## C12：免费检查分层和隐私

| 层级 | 触发与执行 | 失败处理 |
| --- | --- | --- |
| 根常规 CI | 原 push/PR；根14测试、类型、构建、全严重度审计 | 审计服务出错也失败，保留 JSON |
| 05F 常规 CI | 原路径过滤 push/PR；前后端类型、两模式构建、150服务测试、34 PASS+3 DEFERRED；新增5项 CI 防护检查、原生清单、C07 两个反例和真实 CLI 恢复链路 | 不跳过错误，保留日志/清单；已知3项暂缓继续单独列出 |
| 浏览器 CI | PR 路径过滤与手动触发；不对 push 重复下载浏览器；单个 Ubuntu 24.04 标准运行器串行六套，共97项和43条剪贴板断言 | 20分钟超时，同一 PR 新运行取消旧运行；任一失败、少用例、页面错误或复制不一致均失败 |

浏览器缓存只缓存固定 Playwright 配套 Chromium，无矩阵扩散，不引入收费服务、升级套餐或更改仓库可见性。依赖/浏览器安装可访问官方公共下载源；真正执行测试时，Node 子进程只继承必要路径与语言环境，不继承任何 API Key、代理、GitHub Token、生产域名或自定义 NODE_OPTIONS。供应商启用为 false、预算为0；合成夹具内部的 Mock 预算不代表真实服务权限。

测试 Node 连接只允许本机回环和 Unix IPC，浏览器页面请求限制到 127.0.0.1。此防护是测试工具层的额外约束，不修改生产权限代码，也不声称是操作系统级网络隔离。真实登录、邮箱、付费、会员权限服务仍保留原有禁止条件。

`ci-e2e.mjs` 将原始结果写入 `private-raw/`；GitHub 浏览器产物只收录 `safe-artifact/` 中的用例计数和合成页面 PNG。不会上传原始 HTTP 请求、Cookie/Token、会话数据库、浏览器存储、密码或环境变量。成功计数从原测试 JSON 重新验证；43条复制内容逐条比较 expected/actual 后只导出数量。失败原始对象可能包含测试会话，故不会自动上传该原始目录；在隔离本机可重跑取得原始诊断。安全截图均来自新建假账户；不访问用户浏览器历史或真实数据库。

当前仓库为私有。GitHub 免费额度及超额计费必须明确，不因工作流可以执行就宣称执行免费。额度读取缺少权限时记录原始错误，等待用户确认或仅交付未运行的工作流方案；不增加 OAuth 权限、不买额度、不修改预算。分支保护的套餐限制不通过购买套餐绕过，保持 Draft PR 并由 ChatGPT/用户人工复核。

## 本机复核命令

从仓库根执行根项目安装、类型检查、测试与构建；05F 检查在 `prototypes/05f` 中执行。全部使用固定 Node 24.22.0/pnpm 10.34.7 与 `--frozen-lockfile --ignore-scripts`。首次浏览器环境可用 `pnpm exec playwright install --with-deps --only-shell chromium` 安装官方无界面 Chromium；已有 Chrome 可通过 `CHROME_EXECUTABLE` 指定，不改变产品代码。

```sh
pnpm audit --json
pnpm exec tsc --noEmit -p .
pnpm typecheck:server
pnpm test:server
pnpm test:ci-safety
pnpm build
pnpm build:service
pnpm test:e2e
node --experimental-strip-types tests/ci-backup-counterexamples.mjs
node --experimental-strip-types tests/ci-backup-roundtrip.mjs
```

C07 反例程序期待旧的不安全方法出现2个断言失败，检查器确认恰好2个断言失败且0跳过；不能把反例称作安全算法通过。CLI 演练实际执行 backup dry-run、backup、verify、restore，并核对18张表、图片及 unknown 费用预留，仅读写本次合成临时目录。

## 保护、回退与剩余风险

22个历史工作区、119个未跟踪验收文件与原远程分支保留。前后两模式各18张静态截图使用同一台 Mac/同一浏览器与固定假数据；升级后18对截图零像素变化。静态截图不证明完整动画正确，所有视觉和动画源码哈希不变，原浏览器交互回归另外记录。

回退为不采用新 Draft PR、继续精确 PR #30；新分支内依赖/工作流可整体撤回，源数据库没有迁移。本轮不修改 main、旧 PR、原工作区或已有作者历史。不要在旧工作区 reset/clean。

仍未通过生产准入：正式认证/邮箱/支付、供应商书面许可与真实费用、中国大陆无 VPN、AI 内容标识、备案/隐私、生产备份 RPO/RTO、原生解码器 OS 资源隔离与完整第三方许可义务。公告零项、Mock 通过或 CI 成功均不能替代这些审批。本批交付后停止，等待 ChatGPT 独立审核。
