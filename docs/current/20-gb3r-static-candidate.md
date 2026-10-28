# G-B3R 静态候选验收

作者：李斌

## 边界

PR #66 基线 `7ad8ebce8effc952f4c47a377f53027578360a7d`；本轮只验收未部署的 G-B3 候选，不修改公网 Sites，不实现 ZIP。旧版发布检查的 `75bbbb1e84da162e5425543d764dfa1a4d090eb097bda53124dc01bd69697645` 保留在原脚本；原断言在 `10560e04669380b9f34ae0d1508418d42f22444d` 的隔离工作树运行，且保留产品与 `e7269303f522f5f96510f12647ee0b423be48852` 的原一致性检查。历史失败仍可见于 Actions run 40728619623。

## 候选绑定

[候选产物清单](gb3r-candidate-inventory.json)绑定完整 `prototypes/05f` Git tree、5 个静态文件的名称、大小及 SHA-256、清单哈希及锁定 Node/pnpm。候选脚本与旧脚本分离，独立对候选树和产物严格比较；改变产品必须重新验收，不自动更新哈希。JSON 的输入是本机实际构建；跨系统一致性须以 GitHub CI 验证。清单自绑定避免提交 SHA 自引用，实际提交和 tree 以 Git 和 Actions 为准。

“全部 PNG”仅更正为按实际图片格式的未来计划；ZIP 仍为不生成文件的原型演示。

## 安全及视觉限制

静态扫描、合成 XSS、网络拦截、HTTP fixture 的安全头和七路由像素比较属于限定范围测试，不代表找到所有秘密或漏洞；真实公网 Sites 安全头 H01 仍未解决。静态 Mock 不等于正式认证、支付或真实 AI。浏览器检查不证明所有动画时序、真实 Google Fonts 加载或所有环境。Chrome、Safari、Edge 真机覆盖待补；GitHub 无界面 Chromium 不等同桌面 Chrome。

本轮测试和 CI 结果应按最终 Commit 的实际运行结果核对；如失败或未完成不得视为准入通过。G-B4 仍须 ChatGPT 独立复核和项目用户批准。
