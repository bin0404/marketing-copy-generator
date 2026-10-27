# Issue58 审核证据

作者：李斌

对应 [版本化报告](../../current/15-sites-public-demo-risk-assessment.md)。基线为 PR57 `4b33efcbb00b66b3f2bcfe3b44886aea2f8c6f2d`；本目录是本机在该产品树上实际运行的脱敏结果，不冒充 GitHub Actions 结果。最终 PR head 的 CI 可从该 PR Checks 获取；原始 CI Artifact 保留7天。

- `browser/summary.json`：20项专项及七页像素比较；截图仅合成数据，字体在线检查与离线图像分开。
- `browser/network.json`：攻击阶段请求和拦截记录；不是全系统抓包，后续在线字体证据在 `live-fonts.json`。
- `logs/`：实际类型、构建、37业务/19恢复/156服务/7安全、专项及依赖审计输出。绝对私人路径替换为标记；空的类型日志代表无诊断，退出成功另见 `local-tests.json`。
- `deployed-product-comparison.json`：新构建与历史已部署五文件manifest一致。
- `protected-tree.json`：基线既有非文档文件保护；新增专项测试与CI变更另见Git差异。
- `sites-access-recheck.json`：只读 NOT_FOUND；不能由此推断当前站点访问权限。
- `MANIFEST-SHA256.json`：除清单本身外各文件大小及SHA-256。

所有攻击字符串是合成的，不是命令指令。PNG/TXT导出只检查本地临时下载，没有上传或打开为HTML。没有真实Key、Cookie或用户凭据。无需上传额外ZIP；本地测试原始中间目录无需回传。
