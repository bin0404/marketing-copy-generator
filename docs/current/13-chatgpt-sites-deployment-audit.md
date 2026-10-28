# 云笔工坊AI｜Issue #54 Sites 实际部署与公开准入核查

作者：李斌｜2026-10-27（北京时间）

## 结论

**Sites 第 1 版实际部署成功，当前已恢复仅自己可见；公开发布验收 BLOCKED。**

真实平台网址：[云笔工坊AI Sites](https://yunbi-ai-05f-demo.deepsnipe131.chatgpt.site)。当前匿名访问显示“登录后即可访问”，不是面向公众可用的交付。此次曾短暂公开以执行公网复验；发现安全头缺口后立即恢复私有，没有删除站点或版本。

本轮未修改产品代码、视觉、字体、Logo、CSS、动画、会员规则或任何历史 PR。没有真实 AI、支付、邮件或数据库，也未购买额度、绑卡、充值或升级套餐。

## 1. 精确来源及版本

| 对象 | 标识 |
| --- | --- |
| 授权 | [Issue #54](https://github.com/bin0404/marketing-copy-generator/issues/54)，完整读取正文；执行时无补充评论 |
| 基线 GitHub Commit | `a16d11f91d9073228ec2f10298a560383c4771f3`（PR #46） |
| 基线 Git tree | `336ee76fee69eb1d6125c265e856be823b3b513f` |
| 仅编译的目录 | `prototypes/05f` |
| Sites 项目 | `appgprj_6adffae23c7c8191bc64befa8bd2cd4d` |
| Sites 已推送产物来源 Commit | `4083b1e32c21399ee16de4f6686a91113ef964ee` |
| Sites 来源 Git tree | `5a1dcd84784d2f295122fc6da5974fe4913bf25f` |
| 保存版本 ID | `appgprj_6adffae23c7c8191bc64befa8bd2cd4d~appgver_bc1ce6454408819188111b9b6baebae1` |
| 部署 ID | `appgdep_6adffcd56b508191b67f5b97eca3db87`；平台返回 `succeeded` |
| 当前访问策略 | `custom`，revision 3，仅所有者，外部访客 0 |

Sites 自身必须记录其来源仓库的 Commit，不能冒填 GitHub 原提交。因此在新 Sites 仓库保存五个原样静态产物、平台生成的 `.openai/hosting.json` 和非公开目录内的来源清单；[来源映射](../evidence/issue54/source-provenance.json)逐文件固定哈希。上传部署包仅含五个静态文件和托管清单，不含私有 GitHub 历史、后端、审计日志或用户数据。Sites Commit 与 GitHub 原源码 Commit 是不同对象，不能混淆。

本报告独立 GitHub 分支 `deploy/05f-chatgpt-sites` 基于上述 PR #46。没有混入 Netlify/Render 配置。PR #50/#52/#53 及其他历史 PR 保持原样。报告最终 SHA/tree 由本轮 Draft PR 及交付元数据给出，避免自引用。

## 2. 实际执行顺序

1. 读取 Issue、现行方案、开发者手册、固定交付规范和 Sites 技能。建立全新隔离克隆，精确校验基线 SHA/tree；历史工作区不写入。
2. 新建 Sites，立即保存平台返回的真实项目 ID。读取能力：当前用户 owner，允许 custom/public。未请求插件、数据库、文件存储或正式认证能力。
3. 原始 TypeScript 及 Vite 静态构建通过。工具初次安装选用了 pnpm 11.25.0；发现后使用本机已有 pnpm 10.34.7 重新执行 frozen-lockfile/ignore-scripts 安装，再完成检查。锁文件和源码没有变化。Node 为 24.22.0。
4. 执行原有凭据隔离的静态检查：子进程环境白名单，`VITE_05F_SERVER=false`、`ENABLE_PAID_PROVIDERS=false`、`MOCK_PROVIDERS=false`；不执行 `build:service`，不启动服务端。
5. 仅复制已检查的 dist，配置 Sites 静态 `not_found_handling=none`，保持 hash 路由。未增加框架或改变资源。**先 Save version，无 Deploy**，平台保存第 1 版且 deployment_id 为空。
6. localhost 私有预览完成 13 项交互及七页视觉对比。页面使用原八个 Google Fonts 字体家族声明；实际页面所需字体正常加载，未下载为自托管文件。静态截图采用浏览器减少动画偏好，不宣称截图证明全部动态时序正确。
7. 网页 Sites 入口出现条款确认。暂停，由用户本人阅读、确认后继续；未替用户接受条款。账户页显示 Pro；使用情况页显示额外额度余额 0，没有购买或启用自动充值。
8. 部署已保存版本，平台返回成功及真实网址；保持私有时匿名页面要求登录。随后按用户授权设为 public（revision 2），执行全新无登录 Chromium 的实际公网检查。
9. 公网 9 项检查通过，但 HTTP 和实际浏览器均确认安全响应头缺失。依 Issue 的停止条件收回为 private/custom（revision 3）。再次读取平台策略，并由浏览器刷新确认登录门禁。

## 3. 测试与证据

| 测项 | 结果 | 直接证据及限制 |
| --- | --- | --- |
| 原始前端 TypeScript | PASS，退出 0 | `node node_modules/typescript/bin/tsc --noEmit`；成功时无文本输出 |
| 原始生产构建 | PASS | [构建日志](../evidence/issue54/build.log)；保留原大分块警告，未拆包改代码 |
| 本地静态安全/交互 | 13/13 PASS | [结果](../evidence/issue54/local-summary.json)、[控制器输出](../evidence/issue54/static-audit-result.json)；外部请求全部拦截，非公网验收 |
| 静态文件敏感信息扫描 | 5 文件，0 finding | [清单](../evidence/issue54/local-build-inventory.json)；白名单与特征扫描，不是对所有可能密钥的绝对保证 |
| 七页本地视觉 | 7/7 JPEG 字节一致 | [对比哈希](../evidence/issue54/local-visual-comparison.json)；同浏览器、同尺寸、减少动画。初次 Studio/作品库截图有加载时序差异，等待字体稳定后复核一致，没有修改页面 |
| 公网独立浏览器 | 9/9 PASS | [原始日志](../evidence/issue54/public-e2e.log)、[完整结果](../evidence/issue54/public-browser/summary.json) |
| 公网七页刷新/前进/后退 | PASS | S01：旧工作台、Studio、分析、品牌、作品库、账户、Plans；首页也实际访问 |
| 模拟登录/确认开通/登出 | PASS | S02/S03/S06；账号密码不持久化，先选档再确认；登出撤销高级 Mock |
| 免费 Mock 文案/图片/方案 | PASS | S04/S05；图片 SHA 等于基线固定 PNG；无真实供应商 |
| P02/P03 保存/刷新/新标签 | PASS | S07/S08；使用合成数据，无真实用户数据；新浏览器隔离 |
| 公网 API/敏感路径 | GET 404 | [HTTP 原始记录](../evidence/issue54/public-http.json)：session、login、orders、缺失路径、`.env`、`.git/config`；不推断所有路径和方法均已完整测试 |
| 公网 JS/CSS 哈希 | PASS | 与五文件来源清单一致；实际浏览器 HTML 也与原 index.html 字节一致 |
| 浏览器错误/真实 API 请求 | 0 / 0 | S09；请求只允许站点及两个 Google Fonts 域，实际无其他请求或阻止记录 |
| 安全响应头 | **FAIL** | HTTP 与浏览器实际 Document 响应均未提供 CSP、nosniff、Referrer-Policy、X-Frame-Options；不是配置通过 |
| 缓存 | 已实测，非原策略 | HTML/JS/CSS 为 `public, max-age=0, must-revalidate`，不是此前哈希资源一年 immutable 规则 |
| 最终公开访问 | **BLOCKED / 已收回** | [最终私有门禁截图](../evidence/issue54/final-private-gate.jpg)、[平台状态](../evidence/issue54/sites-status.json) |
| Sites 专属用量/账单 | **无法确认数值** | 工具及检查的使用情况页未暴露托管流量、存储剩余额度或独立账单；Codex 17% 不是 Sites 托管余额 |

公网自动化使用原静态测试的 S01–S08 交互步骤，增加禁止业务 API/外部供应商的 S09。执行脚本：[public-e2e.mjs](../evidence/issue54/public-e2e.mjs)。它的复现布局为 `evidence/` 与已安装依赖的 `checkout/` 同级，使用免费、无登录浏览器；当前站点私有，直接重跑预期会被门禁拦截，不应绕过。首次脚本路径 URL 解码错误在浏览器启动前修正；上表对应修正后实际完整执行。

公网首个 CLI 根路径样本是 200/1887 字节，与候选 HTML 不同，未将该样本计为 HTML 一致。之后一次默认 Python 客户端得到 403，保留为访问差异，不能宣称任意爬虫都可访问。实际浏览器获取的 [HTML](../evidence/issue54/public-index-observed.html) 为候选原文，干净 Chromium 完成 9 项复验。没有假设不同客户端响应差异的原因。

## 4. 阻断与最小后续方案

### H01（高）：公开托管缺少已要求的浏览器安全隔离

当前静态部署没有 CSP `connect-src 'none'` 等预期响应头。功能测试没有发生真实业务网络请求，但“本次未请求”不等于浏览器能够强制阻断出网。不能将 Sites 默认托管当作此前 localhost 安全宿主的等价实现。

已采取回退：保留第 1 版并恢复仅所有者可见。后续先只读确认 Sites 是否支持原生静态自定义响应头；如支持，在**新的适配 Draft PR**加入最小托管配置和相应免费测试。若必须使用 Worker，只提供不连接数据库/供应商的静态转发与响应头方案供 ChatGPT 审核，不自行转换框架或实现。需要兼顾 Google Fonts、原内联样式与固定图片，不能以安全头修复之名替换视觉。获批后才进行配置改动、私有验证及再次公开。

### H02（中）：Sites 专属额度和计费可观测性不足

本轮创建、保存、部署未出现购买或收费确认，也未执行任何购买动作。当前 Pro 与额外额度余额 0 已核实；Sites 专属托管剩余额度及费用流水无法从现有接口/页面获得，故不能断言“托管永久免费、无限量、已核对账单为0”。公开前由用户/ChatGPT补充账户 Sites 额度或官方适用计费依据；不购买资源来解决。

### H03（低）：缓存策略差异

功能可运行，资源哈希一致；Sites 默认每次再验证可能增加加载与流量成本。后续与 H01 一起确认静态头配置能力，不单独更改应用分包或字体。

## 5. 保留、隐私与交接

- 上传仅含合成 Mock 静态产物；仓库仍私有，main/旧 PR 不合并、不修改。没有环境密钥、服务数据、认证 Cookie 或历史私人 ZIP。
- [证据清单](../evidence/issue54/MANIFEST-SHA256.json)逐文件提供大小和 SHA-256。条款证据仅裁取弹窗，排除背后的私人聊天；工具返回的邮箱、令牌、签名图片地址均不纳入报告。
- 当前实现无产品差异；所有 GitHub 修改只在 docs 内。本轮作者及提交者李斌；未配置邮箱时仅本次使用 `bin@localhost`，不重写历史。
- 本轮没有重跑后端全部回归：没有后端代码修改，也未启动后端。执行的是本轮相关原始前端检查、13 项静态验收和 9 项公网验收；GitHub 文档/根项目 CI 另由本轮 Draft PR 自动执行，不能用历史绿灯替代。
- 当前回滚已完成访问策略收回；无需撤销业务代码。保留版本和来源，后续报告纠正用新提交，不强推或删除历史。
- 下一步负责人：ChatGPT 审核 H01/H02 和最小适配路径；用户批准必要配置后，Codex继续。**本轮停止，不自行再公开。**

官方依据：[Sites 使用及限制](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites)、[现有工程与 Sites 指南](https://learn.chatgpt.com/docs/sites)。工具实际返回及原始测试结果优先于“通常兼容”的泛化说明。
