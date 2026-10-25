# PR #17 审核补修与免费测试记录

作者：李斌

日期：2026-10-25（北京时间）

本轮在现有 `feat/05f-v15-stage-b-service-wiring` 分支补修，修复前提交为 `8e0420e1feb93e6cc2f4f5fbd33462809d59f9a2`。依据 PR #17 的 ChatGPT 审核及用户随后对旧工作台空输入控件的明确授权。不重新开发阶段 B，不新建 PR。

## 修复范围

| 事项 | 最终行为 | 对应文件 |
| --- | --- | --- |
| B站 | 标题并入正文；隐藏独立标题、标签；整篇复制与正文一致 | `studio/resultPresentation05f.ts`、`studio/StudioServicePanels05F.tsx` |
| 微博、知乎 | 隐藏独立标题；保留正文、标签、配图；整篇复制不含隐藏标题 | 同上 |
| 其他平台 | 使用原有按钮样式提供标题、正文分别复制及整篇复制；切换平台／版本使用当前交付 | 同上 |
| 旧工作台空输入 | 仅服务模式原有输入 span 在空值时增加 `inline-block/minWidth:1ch`；非空时移除这两项局部样式 | `Workbench05F.tsx` |
| 旧工作台粘贴 | 在同一控件内以原生 `insertText` 插入纯文本，避免粘贴生成块级 HTML 后增加空行；保留原生撤销／重做 | `Workbench05F.tsx` |

前三个生产文件均位于 `src/candidates/c05f/` 下。另新增 `server/result-presentation.test.ts`、`tests/pr17-results-e2e.mjs`、`tests/pr17-workbench-visual.mjs`，修改测试专用 `tests/stage-b-harness.ts`，以及本报告；共 8 个文件。未修改生产服务端、供应商接入、额度算法、全局 CSS、Logo、字体、布局或动效关键帧。

平台投影不修改供应商原始交付数据。标题、正文、全文使用同一投影结果，防止显示与复制规则分离。

## 验证结果

环境为 Mac、Node 24.22.0、Chrome for Testing 151.0.7922.34。浏览器下载包 MD5 `2032798cd20e97a388def2d7e1cbe1a5` 已校验。远端既有 CI 使用 Node 22，其精确提交结果另存于证据包。

| 检查 | 结果 |
| --- | --- |
| 原配置前端 TypeScript、服务端 TypeScript | PASS |
| 原型、服务模式生产构建 | PASS |
| 服务端／契约免费 Mock | 54 PASS（原 42 + 新增 12） |
| 原业务回归 | 34 PASS、3 DEFERRED；没有新增暂缓 |
| 本轮浏览器用例 | 23 组 PASS，页面运行错误 0 |
| 实际剪贴板 | 37 次逐字符匹配 |
| 原阶段 B 浏览器矩阵 | 28 组 PASS，页面运行错误 0 |
| 原 D 款根项目 | 14 项测试、类型检查、生产构建 PASS；源码未变 |

本轮浏览器矩阵覆盖小红书、抖音、微信朋友圈、微信公众号、淘宝、微博、B站、知乎各两版，真实控件生成、结果与标签可见性、配图加载、分别复制与全文复制、反复切换和刷新；切换和复制不新增生成任务或额度。

旧工作台覆盖空值真实点击、键盘输入、清空再点击、Tab 聚焦、真实剪贴板多行／空行粘贴、撤销／重做、刷新恢复、退出后访客及另一账户隔离、实际 HTTP Mock 生成、编辑、保存和刷新恢复。0 图请求没有图片调用。既有 B17 同时复测原五页、V15 及动效实验室的加载、刷新和历史导航。

旧输入保留原有 HTML 空白显示规则：连续空格会折叠，原生插入可能附带末尾换行。旧输入断言仅规范化 NBSP、连续空格及末尾换行，**不合并内部空行**；原始 DOM、输入和保存值保留在 `final-targeted/legacy-paste.json`。平台交付及 37 次剪贴板断言没有这些规范化处理。

原回归的 U07（销售模拟持久化）、U11（品牌模拟关联刷新）、U26（模拟账户跨日额度）仍暂缓，不能计为通过，也不能据此宣称真实后端上线通过。

## 视觉证据

与修复前精确提交对照，固定 1600×1400、DPR 1、时间与账户数据，屏蔽外网字体，等待字体与稳定帧；仅在截图测试环境关闭动画、过渡及原生光标。未修改产品动效。

| 旧工作台状态 | 差异像素 | 说明 |
| --- | ---: | --- |
| 服务模式非空输入 | 0 | 原有文本、显示方式、页面布局一致 |
| 服务模式空输入 | 39 | 位于 `(185,423)–(194,436)`，原有装饰光标随获准增加的约 7.8px 点击宽度移动 |
| 原型模式，第一次基线对修复后 | 27 | 保留原始差异，不计为 0 |
| 原型模式，第一次基线对重复基线 | 27 | 同样位置出现相同差异 |
| 原型模式，重复基线对修复后 | 0 | 证明上述 27 像素来自基线复拍波动 |

18 个受保护 CSS、Logo、共享动效文件 SHA256 与修复前一致。各平台结果区域的可见变化属于本次已授权的展示／复制规则调整，不宣称这些区域像素为零。本轮没有重做所有页面静态视觉验收，也没有覆盖或否定既有 P05 差异证据。

排查期间保留了原始空值点击失败与粘贴增加空行的证据。曾尝试的 `plaintext-only` 编辑模式改变非空空格显示，已撤回；仅增加行内 padding 的方案不能保证真实点击后的输入，也已撤回。最终结果只以 `final-*` 证据为准。

## 复现与交付

在 `prototypes/05f` 执行，先安装锁定依赖：

```sh
pnpm exec tsc --noEmit -p .
pnpm run typecheck:server
pnpm run test:server
pnpm run build
node --import ./tests/register.mjs ./tests/regression.mjs
pnpm run build:service
node --experimental-strip-types tests/pr17-results-e2e.mjs
node --experimental-strip-types tests/stage-b-e2e.mjs
node --experimental-strip-types tests/stage-b-links.mjs
```

浏览器测试需要可用的 Playwright 与 Chrome；可指定 `PLAYWRIGHT_PACKAGE`、`CHROME_EXECUTABLE`、`EVIDENCE_DIR`。上述三个浏览器脚本顺序执行，各自使用 loopback 8797、临时 SQLite 与 `MockProvider`，结束关闭服务并删除自身测试数据库。不得替换为真实供应商。

视觉脚本为 `tests/pr17-workbench-visual.mjs`：以基线提交独立构建原型和服务模式，分别传入 `BASELINE_PROTOTYPE_DIR`、`BASELINE_SERVICE_DIR`；当前原型构建放 `.tmp-pr17-prototype`，当前服务构建放 `dist`。脚本使用 loopback 8798，不修改源代码。

独立证据包包含最终测试日志、原始截图、像素结果、实际剪贴板与合成任务请求、完整补丁、提交信息、文件 SHA256 清单和远端 CI 结果。排除密钥、cookie、私有数据库、依赖和构建产物。代码与本报告提交至原 Draft PR #17，最终 SHA 见 PR 和证据包 `commit.json`。

本轮全部使用免费 Mock，未使用真实 APIMart／DeepSeek Key，未发起收费调用、付款、合并或部署。真实模型效果、生产部署及本次 ChatGPT 独立复核仍未验证。完成提交后停止，等待复审。

## 最新复审补修：所有平台单独复制正文

依据 [ChatGPT Review 5642488479](https://github.com/bin0404/marketing-copy-generator/pull/17#pullrequestreview-5642488479)，本次以 `f423c6336b284818423d1b251a43427bb5b0b20c` 为基线，仅将 `StudioServicePanels05F.tsx` 的“复制正文”按钮移到标题条件外。“复制标题”仍仅在存在独立标题时出现；结果投影函数、全文复制、旧工作台、CSS 和动效均未修改。

对应 E2E 对所有平台明确检查正文按钮可见，并读取真实剪贴板逐字符比较。新增 B站、微博、知乎各两版共 6 次正文复制断言：B站含并入的标题、不含标签；微博／知乎不含隐藏标题和标签。各平台原有全文复制断言保留。当前目标浏览器测试为 23 组，实际剪贴板核对从上节历史记录的 37 次增加至 **43 次**。

本次重新执行前端／服务端 TypeScript、原型／服务两种生产构建、54 项免费 Mock、34 项通过与 3 项既有暂缓的业务回归、23 组目标及 28 组既有浏览器测试。执行日志、6 次新增正文复制原文、各平台两版截图和精确提交 CI 状态存入独立证据目录 `05F-PR17-body-copy-evidence`。上节旧工作台像素结果为前一轮证据，本次没有重拍或冒称重新验证。

修改文件仅为上述组件、`tests/pr17-results-e2e.mjs` 和本报告。继续使用同一 Draft PR #17，等待 ChatGPT 最终复审，不合并、不部署、不调用收费 API。
