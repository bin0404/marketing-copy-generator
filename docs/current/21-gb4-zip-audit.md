# G-B4 作品库 ZIP 导出审计

作者：李斌

## 范围与设计

基于 PR #66 `d64f81d090fcc481b7146bc2c859dab52699880d`，只对 P04 已保存作品的所选版本启用真实 ZIP；P01 未保存编辑器不启用。所有文件先准备及验证，随后在独立 Worker 中使用 STORE 一次生成，浏览器只发起一次下载；提示不声称已保存至磁盘。任一图片过期、缺失、无权限、格式错误、取消或身份变更都拒绝整包。关闭弹窗取消；10 秒每张、30 秒整包；TXT 1 MiB、图片 10 MiB、9 图及总输入（含清单）32 MiB。TXT 原文保留 BOM；图片服务原件保留字节，原型 SVG 绘制成既有 1080×1440 PNG；清单给出作品/版本、路径、格式、大小、SHA-256，不含身份凭据。作品/草稿/额度不写入。并发写入路径来自已有安全命名并以 NFC/大小写拒绝重复；固定编号区分图像。

依赖固定 [fflate 0.8.3](https://registry.npmjs.org/fflate/0.8.3)，MIT，无运行依赖，使用 `zipSync(...,{level:0})` 写 STORE，不使用不可信 ZIP 解析或 Deflate 流。先前隔离包 SHA-256 `38c2cd824402407b43153c782274aec2ea83ea688e4aa0b743c5f2c305857d92`，registry SHA-512 与锁文件一致；此前登记的 fflate unzipSync 问题未用于本路径，不能推断库无漏洞。本轮 npm audit 所有级别 0；GitHub npm advisory 按版本查询没有结果，这是查询时点信息，不是安全保证。

## 隔离安全策略

原始 05F 旧策略 `worker-src 'none'`、原脚本和 G-B3R 清单不改。新候选为可取消的同源 Worker 单独使用 localhost 策略 `worker-src 'self'`；相较旧策略这是权限放宽，仍禁止跨域 Worker，不等于线上或 ChatGPT Sites 已设置安全头。宿主允许已清单锁定的六文件并执行旧路径、Host、缓存、CSP 和头部检查；[候选清单](gb4-candidate-inventory.json)包含完整产品树与逐文件哈希。原 `75bbbb...` 和 G-B3R `ff47d5...` 均在独立历史工作树运行各自断言，不覆盖历史基线。不得将此模拟策略描述为 H01 已解决。

## 实测与限制

本机 Node 24.22.0、隔离依赖和合成数据：浏览器真实下载 0、1、9 图 ZIP，混合 PNG/JPEG，所选 v2 和另一个作品，并真实下载单独 TXT、PNG、JPEG；Python zipfile 独立检查文件数、路径、STORE、CRC、BOM、SHA-256及图片原字节。[日志](../developer/evidence/gb4/)记录成功；过期、403、伪造、用户取消、账户切换、数量/体积上限被拒绝，实测单图及整包超时。Chrome、Safari、Edge 真机 DEFERRED；Playwright Firefox 自动化版完成 0、1、9 图 ZIP 下载与独立 CRC/哈希核验；桌面实机全面验收仍 DEFERRED。使用 headless Chromium 不等同用户桌面 Chrome。长文最大边界、超时和取消跨全部浏览器未完全验证；图像解码不能替代服务端 C05。截图七路由为同构建 localhost 宿主与预览的比较，不代表新旧版本的所有状态与动画一致；必要提示文案已变化。正式发布、服务端账户隔离和真实收费 API 不在本轮范围。

完整回归与最终提交的 GitHub Actions 以对应 SHA 的实际运行状态为准；失败不因本机通过而忽略。旧公网 Sites 未更改，部署需另行授权；等待独立审核，不合并。


## 原视觉基线失败与受限复验

GitHub run [40735866764](https://github.com/bin0404/marketing-copy-generator/actions/runs/40735866764) 原恢复视觉断言失败；本机复现为 P04 底部 ZIP 说明更新造成 4,690 像素变化，边界 x=1001–1498、y=1211–1224。P01/P02/P03/P05/Studio/Plans 均为零。后续只允许 P04 的 x=950–1550、y=1200–1230 提示区域内像素变化，其他区域仍要求零差异，保留原始前后截图和变化统计。该有限区域内的其他变化不能由该断言单独区分，需人工审核；导出弹窗未全面作前后像素比较。源码变更文件名单由精确集合断言，新增两项必要入口/提示代码，未更改 CSS。
