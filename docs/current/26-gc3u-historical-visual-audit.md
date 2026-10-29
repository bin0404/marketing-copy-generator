# G-C3U｜历史视觉测试隔离诊断

作者：李斌。基于 main `d10e211948513642c5ca5a794ba6182e72d6e432` 和 PR #72 `51fa72a9a2e55c69a04b3946a0c47b72d44e8451`。Issue #69 保持 Open。

## 原始失败与保护

[静态 CI 40767057101](https://github.com/bin0404/marketing-copy-generator/actions/runs/40767057101)：attempt 1 的历史 G-B3R 视觉子进程失败；attempt 2 在历史 G-C3R 视觉子进程失败。外层日志只报告 `visual failed` 与退出 1，未暴露具体路由、差异像素或原始子进程日志；此前页面和坐标为 UNKNOWN，不能据此归咎于任何原因。不能把补验失败改写为通过，也不能放宽零像素断言、覆盖旧清单或跳过历史测试。

本批在独立工作树检出 G-B3R `d64f81d090fcc481b7146bc2c859dab52699880d` 和 G-C3R `2e1b3ac04a60210d4e6ac73cc1ca5eb0d6512833`，原样运行各自历史视觉脚本，每个历史提交预定三次；外部观察器只读取原始退出码、脚本报告及原图并计算差异坐标和最大通道差，不修改历史脚本和断言。固定 Node 24.22.0、Playwright 1.64.1、视窗 1600×1400 DPR1，外链阻断、等待 `document.fonts.ready`、冻结动画与过渡、等待 300ms；每次独立 PASS/FAIL 不自动重试。

## 本机结果及范围

macOS arm64、Chromium 156.0.8078.4 的六次历史原始检查均 PASS（各3/3），七页所有对照差异均为零；没有在本机复现两次历史 CI 失败。独立补充字体探针在实际页面上检查 P01/P04、预览/托管两侧的计算字体、浏览器实际绘制字体和动画状态；系统字体匹配结果在 macOS 因缺少 fontconfig 为 UNKNOWN。额外探针使用相同静态产物及视觉环境，但不替代历史检查。

Linux 结果必须以本次固定 GitHub CI 的原始产物为准。仅靠本机通过，不能推断 GitHub 失败原因，更不能宣布静态准入恢复。比较时区分截图像素、字体、时序和宿主差异；无证据的因素标记 UNKNOWN。原始截图仅包含合成页面；不保存凭据、存储原文或真实经营数据。

## 结论与回归

待 GitHub 固定样本与原有完整静态工作流完成后评估；如果不能稳定证实原因，保持 UNKNOWN 并停止扩大实验。不修改产品、Figma、业务、会员、支付或供应商，不部署或调用收费 API；Issue #69 保持 Open，等 ChatGPT 独立复核。

## Linux 固定样本和跨宿主观察

初始诊断提交 `65a153ed496469d46fd4a08cd88e44e68e5e03f5` 的 [GitHub run 40804067964](https://github.com/bin0404/marketing-copy-generator/actions/runs/40804067964) 按预定次数执行，G-B3R 3/3、G-C3R 3/3 均 PASS，每次七页面全部零差异，原始退出码均为 0。外部复算结果、各页面原图 SHA-256 和浏览器信息见[Linux脱敏原始摘要](evidence/gc3u/linux-results.json)，[原始配对截图和完整诊断 artifact](https://github.com/bin0404/marketing-copy-generator/actions/runs/40804067964/artifacts/12867143682)有保留期限。

Linux 和 macOS 均为 Node 24.22.0、Playwright 1.64.1、Chromium 156.0.8078.4；相同 1600×1400 DPR1、固定时钟、300ms、外链阻断、测试冻结动画。独立字体探针仅对 P01/P04 的 h1 文字观察：Mac 绘制 Songti SC；Linux 绘制 Liberation Serif 与 WenQuanYi Zen Hei。同一宿主的 preview 与 host 在这两页的探针显示相同绘制字体；实际页面样本中字体集合为 0、动画在探测时及冻结后均为 0。字体不同表明跨宿主环境不同，但不能由此认定历史 GitHub 同宿主两侧曾使用不同字体或认定失败原因。P01/P04、h1 的观察不代表其他页面、节点和所有帧。

**历史原失败路由、差异像素、最大通道差、bbox 和具体原因仍 UNKNOWN。** 对历史原始脚本源码不改断言的这六次有限样本均通过，不能否定 40767057101 的历史失败。若完整静态工作流通过，也仅证明对应提交与当次运行通过，不能证明零随机性或关闭 Issue #69。

初始诊断提交 `65a153ed496469d46fd4a08cd88e44e68e5e03f5` 的[完整静态工作流 40804205189](https://github.com/bin0404/marketing-copy-generator/actions/runs/40804205189) 通过，包括历史基线、G-C3T 候选、C12 驱动和独立构建对比。它只证明该提交的单次完整运行通过；原工作流 40767057101 的两次失败与根因未知仍保留。本报告的后续文档提交如需作为新精确 HEAD 验收，须单独核查其对应 CI，不能把旧提交运行冒充新提交运行。
