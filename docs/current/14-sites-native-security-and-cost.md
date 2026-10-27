# 云笔工坊AI｜Issue #56 Sites 原生安全头与套餐权益核查

作者：李斌｜核查日期：2026-10-27（北京时间）

## 结论与停止线

**H01 仍未关闭，公开准入仍为 NO-GO。当前站点保持仅所有者可见；本轮没有保存新 Sites 版本、部署或改变访问权限。**

现有 Sites 静态工具、管理界面和查阅的官方文档没有提供可用的自定义 HTTP 响应头配置入口。针对整个托管平台的能力只能判为 **UNKNOWN（无法确认）**，不能把“未找到文档”扩大为“平台所有模式绝不支持”。针对当前静态 manifest 的配置字段则明确不可用。没有证据证明 CSP、X-Frame-Options、nosniff、Referrer-Policy 已在当前应用响应中生效；不能用本地服务器、meta 标签或私有门禁响应替代证明。

**H02 已找到当前 Pro 包含 Sites 托管的官方依据**，不再因“额外额度为 0”判定无法托管。本轮未发生新增购买，使用现有套餐当前包含的权益。具体流量、存储剩余额度、超额价格、暂停阈值及账户实际账单仍为 UNKNOWN；不承诺永久免费、无限量或已核对账单为零。

## 1. 授权、基线与证据层级

- 授权：[Issue #56](https://github.com/bin0404/marketing-copy-generator/issues/56)，已完整读取，执行时评论为空。
- 基线：PR #55 Commit `533ff957dbcbfde969df6956204286fe1277bf79`，tree `6942a8fab34e2783e2b940c59e2ccf2dd2651a06`。新隔离克隆分支 `audit/05f-sites-native-headers`，堆叠目标 `deploy/05f-chatgpt-sites`，不改 main、旧 PR 或历史工作区。
- [独立审核原文](https://github.com/bin0404/marketing-copy-generator/pull/55#pullrequestreview-5661304600)：部署/演示证据通过，公开安全未通过。该审核不是原生头支持证明。
- 本轮证据：[平台状态](../evidence/issue56/sites-status.json)、[工具与 UI 能力记录](../evidence/issue56/platform-surface.json)、[脱敏设置截图](../evidence/issue56/settings-owner-only.jpg)、[基线](../evidence/issue56/baseline.json)。工具响应仅白名单摘录，不保存邮箱、用户 ID、认证 token 或签名 URL。
- 历史公开 HTTP 证据复用 PR #55：[浏览器主文档](../evidence/issue54/browser-response-headers.json)、[HTTP 样本](../evidence/issue54/public-http.json)、[浏览器请求](../evidence/issue54/public-browser/summary.json)。明确是上一批公开期间数据，本轮没有再公开重测。

## 2. 原生能力矩阵

AVAILABLE 表示有可复核支持依据；UNAVAILABLE 仅限明确受检入口；UNKNOWN 表示不能证实支持或生效，不等于安全通过。

| 对象 | 当前受检入口 | 平台原生能力 / 实际生效 | 说明 |
| --- | --- | --- | --- |
| 静态 manifest 自定义 headers | UNAVAILABLE | UNKNOWN | 插件 1.1.2 的 `prepare-site-build.cjs` 79–95 行仅接受 `directory`、`not_found_handling`；未向真实 manifest 猜填字段 |
| Sites 网页设置安全头入口 | UNAVAILABLE（本账户可见 UI） | UNKNOWN | 设置显示名称、URL、域名、共享、环境变量及删除；环境变量不能自动变为 HTTP 头 |
| HTML 的 CSP | 无已验证配置 | UNKNOWN；历史样本缺失 | 不能记录为已修复 |
| X-Frame-Options / CSP frame-ancestors | 无已验证配置 | UNKNOWN；历史样本缺失 | 防嵌入策略必须考虑平台预览、嵌套窗口及正式页面差别 |
| X-Content-Type-Options: nosniff | 无已验证配置 | UNKNOWN；历史样本缺失 | 应逐一验证 JS/CSS 的真实 MIME 与响应头 |
| Referrer-Policy HTTP 头 | 无已验证配置 | UNKNOWN；历史样本缺失 | 文档 meta 可控制部分引用来源行为，不能证明 HTTP 头生效 |
| 静态资源/404 头覆盖 | 无已验证配置 | UNKNOWN | 主文档一次观测不能推定资源、缺失路径或平台门禁使用相同策略 |
| 自定义缓存策略 | 无已验证配置 | UNKNOWN | 历史 HTML/JS/CSS 为 `public, max-age=0, must-revalidate`，不能伪称 immutable |
| 仅所有者访问控制 | AVAILABLE | 当前工具和 UI 均确认 | custom revision 3，1 owner、0 其他用户、0 组、0 外部访客；未写入策略 |

未发现 `_headers` 文件或静态响应头扩展的 Sites 官方契约；其他供应商的同名功能不能移植推断。Sites 支持服务端运行时不等于当前静态托管支持原生 header 配置，本轮不切换运行时、不搭建任何内外部 Worker、代理或 CDN。

检索覆盖 [Sites 概览](https://learn.chatgpt.com/docs/sites)、[管理说明](https://learn.chatgpt.com/docs/sites/managing-a-site)、[Help Center](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites)、当前工具契约、安装技能及静态打包器、当前账户设置 UI。前两份资料说明管理和存储入口，但未给出安全头配置方式。官方页面会更新，此结论仅覆盖本次检索；如平台后续公布支持方式，须重新核验 HTML/JS/CSS/404，而非直接标记通过。

## 3. CSP 与平台浏览器验证兼容性

历史浏览器记录包含 `/cdn-cgi/challenge-platform/scripts/jsd/main.js` 和同前缀 XHR；这是平台浏览器验证流量，不是真实 AI 或业务 API。PR #55 中“无真实 API 请求”不能解读为“页面绝无网络请求”。

[Cloudflare 官方 JavaScript Detections 说明](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/javascript-detections/)要求考虑同源验证脚本与内联引导脚本，且不支持通过 meta 设置的 nonce。结合历史 XHR 可推断，旧宿主的 `connect-src 'none'` 可能阻断验证。单纯加入 `'self'` 又会允许同源业务 API，必须独立保留 `/api/05f` 真实 404/方法与出网约束，不能用更宽的 CSP 宣称原隔离不变。

尚未取得 Sites 为本项目提供的兼容 CSP 契约或 nonce 注入接口。本轮不复制静态 nonce、不增加 `unsafe-inline`/通配来源、不关闭浏览器验证、不修改平台挑战路径。未来由平台确认允许的来源、注入方式和缓存交互后，再在明确授权的私有环境验证新访客、重复访问、刷新、字体、七路由及业务 API；不能把固定一次的挑战 URL 写成永久白名单。

## 4. meta 方案边界与本轮不做 POC 的原因

[MDN frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors)明确其不支持 meta；[X-Frame-Options](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options)也不能靠 HTML meta 实现。[Referrer-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy)可用独立 `meta name="referrer"` 控制文档策略，但不是响应头。[nosniff](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options)作用于真实资源响应，HTML 标签不能给 JS/CSS 增加该头；HSTS 同样不是 meta 替代项。

因此 meta POC 无法关闭本任务 H01，且不能在本地完整模拟平台动态验证链。本轮选择只读研究，不改 index.html、不生成新的应用构建、不运行无必要的七页回归。没有把 fetch 拦截器或 iframe-buster 当作安全边界。原视觉/功能保护使用 Git 全量非文档 blob+mode 一致性核对；这不等同于本轮浏览器像素或动效重测。

## 5. Pro 托管权益与零额外费用边界

2026-10-27 核对官方 [Help Center FAQ](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites) 的 “Is Sites hosting included with ChatGPT Plus and Pro?”：当前包含托管；创建/编辑消耗 Codex 使用量。官方 [价格页 Sites 小节](https://learn.chatgpt.com/docs/pricing)将包含权益限定在符合条件套餐的公测阶段。

| 问题 | 本轮结论 |
| --- | --- |
| 当前账户套餐 | 网页个人资料菜单实见 Pro；未打开或导出私人账单 |
| Sites 托管是否当前包含 | 是，官方 FAQ 明确覆盖 Plus/Pro；不是仅据 Enterprise 豁免推断 |
| 网站数量 | 官方没有固定数量上限，但跨站点用量/存储限制仍适用 |
| 单站存储 | 官方列 D1 10 GB、文件存储无固定单站上限；本项目未启用这些服务，不能据此推算静态托管带宽 |
| 本账户剩余托管流量/存储 | UNKNOWN，现有 get_site 与设置页未提供专属额度值 |
| 超额单价、到期后政策、自动收费阈值 | UNKNOWN；未发现适用于此 Pro 账户的明确数值，不将公测包含权益写成永久承诺 |
| 额外额度 0 / Codex 百分比 | 均不能代表托管余额耗尽或充足；以前观测不当作本轮账单 |
| 本轮新增购买 | 无购买、绑卡、充值、套餐变更、真实收费 API 或部署动作；未声称读取账单余额为零 |

出现购买、付费升级或额度不足提示即停止；不为解锁功能尝试支付。H02 的“当前包含权益依据”已补足；精确余额与未来计费保留未知，不因此要求用户上传敏感账单。

## 6. 免费检查、CI 与回滚

- 本地执行既有 `node scripts/check-developer-docs.mjs`，检查文档、链接和源码目录清单；原始结果见[本地检查](../evidence/issue56/local-docs.json)。该命令不验证官方外链内容或产品运行时。
- 对全部非 docs 路径比对 Git mode/blob，见[保护检查](../evidence/issue56/protected-tree.json)。产品、依赖、CI、字体和动效均没有修改；本轮未跑产品 E2E/视觉或真实平台头测试，不能借用旧测试称本轮通过。
- 推送后复用既有免费的 Developer handbook 与 Frontend CI，精确运行对象/结果见 Draft PR Checks 和交付链接。前者明确 checkout PR head，后者 PR 事件可能测合成 merge SHA，须区别；push 事件测分支精确 SHA。产物保留 7 天。CI 绿色只验证文档及原根项目，不关闭 H01/H02 未知项。
- 新增/修改仅 `docs/` 内报告、手册及脱敏证据；[证据清单](../evidence/issue56/MANIFEST-SHA256.json)记录大小和哈希。GitHub 原始 CI 可独立取得，不需用户上传完整 ZIP。
- 回滚：未改运行站点，当前权限无需回滚。文档如需纠正，用新提交或撤回本 Draft PR，不强推、不删除历史。作者/提交者均李斌；仓库无邮箱配置，仅本次使用 `bin@localhost`，不猜测邮箱。

## 7. 下一步与剩余缺口

本轮交 ChatGPT 独立审核。平台原生头契约、HTML/静态资源/404 的真实生效证据及账户专属托管额度仍缺失，不能由本地证明补齐。GitHub 可取得本轮支撑结论的脱敏记录；没有必须由用户回传的本机独占关键证据。

未来可选：继续仅所有者演示；或在用户单独明确知情接受纯 Mock 公开风险后另开批准流程。当前不选择第二项，也不以本报告授权公开。更严格安全准入须等待平台原生支持证据及获准的私有验收；不自行迁移到其他收费或代理服务。
