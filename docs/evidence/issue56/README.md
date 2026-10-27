# Issue #56 证据说明

作者：李斌

- `sites-status.json`：只读平台返回的白名单投影，私有 revision 3；不含用户标识、邮箱、凭据或签名截图 URL。
- `platform-surface.json`：当前安装插件版本/哈希、静态字段范围、UI 可见设置及 Pro 菜单观察；不是服务器支持证明。
- `settings-owner-only.jpg`：本轮网页设置截图，裁掉私人侧栏。
- `baseline.json`、`protected-tree.json`：受验基线与全部非文档内容/mode 保护核对。
- `local-docs.json`：本地既有文档检查器的原始输出。commit/tree 字段表示执行时 HEAD（PR55），实际检查本轮未提交工作文件；最终精确 SHA 的验证看 GitHub CI，不把它误当作最终提交的 CI。
- `MANIFEST-SHA256.json`：本目录证据的字节数及 SHA-256，不包含清单自身，避免自引用。

旧公开 HTTP/浏览器证据仍在 `../issue54/`，本轮只复用，未重新公开执行。缺失的原生安全头证明、专属托管额度不能靠本文件补齐。官方页面读取时间为2026-10-27，网址与具体结论见报告，未复制全文。
