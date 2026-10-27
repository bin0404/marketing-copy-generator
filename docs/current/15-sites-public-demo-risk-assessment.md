# 云笔工坊AI｜Sites 纯静态 Mock 公开安全专项评估

作者：李斌
日期：2026-10-27｜授权：[Issue #58](https://github.com/bin0404/marketing-copy-generator/issues/58)｜状态：待 ChatGPT 独立审核，不是公开许可。

## 结论与决定

在下述有限攻击语料、源码范围和 Chromium 实测中，**没有复现 Issue58 定义的 HIGH 问题**：未发现真实密钥进入五文件静态产物，未发现已测试用户输入执行脚本、恶意链接产生出网请求或演示会员取得真实服务权限。没有因此修改产品逻辑、视觉、字体或动画。不能将本结论解读成不存在任何漏洞。

**建议：可提交为“仅合成数据、无真实账户与交易的 Mock 求职演示”候选，等待独立审核和用户明确接受剩余风险；本轮不重新公开。** 不适合承载真实用户资料、登录凭据、商家经营数据、支付或真实 AI 服务。H01 原生安全头问题没有关闭，当前浏览器侧安全不具备正式 SaaS 的身份和隔离保证。

Sites 本轮只读查询返回 `NOT_FOUND / Sites project not found`，不能据此断定站点删除、公开或私有。最后可复核状态是 Issue56 的 custom revision 3、仅一名 owner、无其他访客。本轮零 Sites 写操作；**当前实际分享状态无法重新确认**。再次公开前必须先在正确账户下重新确认权限及平台行为，不用历史截图代替当前事实。

## 基线、保护边界与变更

- 基线：PR57 Commit `4b33efcbb00b66b3f2bcfe3b44886aea2f8c6f2d`，tree `0ab9c3f034ebe0f9dcdb273c3b3033f1bd9d158c`；[原审核](https://github.com/bin0404/marketing-copy-generator/pull/57#pullrequestreview-5661449282)。
- 独立本地克隆和分支 `audit/05f-sites-mock-risk`，Draft PR 堆叠到 `audit/05f-sites-native-headers`。本批 Commit/tree 由该 PR 和对应 Actions 精确记录，文档不循环自引用。
- 新增测试脚本 [static-demo-security.mjs](../../scripts/static-demo-security.mjs)，给原免费 [静态 CI](../../.github/workflows/static-demo-readiness.yml)增加安全测试及白名单产物；更新本报告、证据及手册。没有产品 HTML meta 变更。
- [保护清单](../evidence/issue58/protected-tree.json)逐文件校验基线所有已有非文档文件，唯一获准改动是上述 CI；新增脚本只在 localhost 测试。原 D、05F/V15、后端、依赖、七页样式与业务均未改动。
- [五文件比对](../evidence/issue58/deployed-product-comparison.json)确认新静态构建与 Issue54 已部署产物 manifest 的五个 SHA-256 全部一致。这是版本化部署证据与本地重建比对，**不是本轮从私有 Sites 重新下载验包**。

## 威胁模型与实测方法

攻击者被假设能够输入、粘贴或导入恶意字符串，也能手动篡改自己的同源浏览器存储；没有合法途径共享服务端账户或跨用户数据库。本轮没有访问真实用户资料。语料包含事件属性、SVG/script、属性闭合、JavaScript/data 协议、Markdown 链接、表单、iframe、模板表达式与 base 注入。只用 `S58-SYNTHETIC` 合成数据和保留测试域 `exfil.invalid`。

控制宿主只绑定 `127.0.0.1`，不附加 CSP，防止测试宿主替应用掩盖 XSS。独立阳性对照确实执行了脚本，随后产品输入用同一检测器断言没有脚本执行或危险 DOM。浏览器拦截外联并记录拦截前的请求；Node 测试启用既有非回环网络拒绝。可选字体检查只放行既有 Google Fonts 两个域。没有真实供应商或对外攻击。

浏览器自动化直接运行生产 bundle，不替换应用 React。Node 的既有 TypeScript 测试加载器只用于读取种子数据/验证器。恶意历史快照先通过现有结构校验，另有损坏结构反例，避免只测必然被丢弃的无效样本。

## 输入、存储与网络影响矩阵

| 攻击面 | 源码位置与真实检查 | 结果与边界 |
| --- | --- | --- |
| Studio 商品、主题、事实、标签及展开选项 | `studio/Studio05F.tsx` 及其子组件；R03 对实际输入和渲染文本注入 | 已执行字段保持文本；这是有限覆盖，不是每种字段组合的穷举 |
| P01/P04 标题、正文、标签、作者、备注、版本、暂存及图片元数据 | `library05f.ts`、`storageValidation05f.ts`、`LibraryDrawer05F.tsx`、`LibraryParts05F.tsx` | R04/R04b：有效 sessionStorage 恶意历史、刷新、版本切换、复制、TXT 真下载及 PNG 真解码均通过；TXT 保留字面文本，PNG 1080×1440 |
| 图片 URL / SVG / data | `LibraryParts05F.tsx` 的 Art05F、downloadArt05 | 历史外链和 SVG data URL 与 assetId 不匹配时不作为图片远端地址加载；原型 SVG 由已编码 DOM 序列化。未测试所有合法 assetId 同源路径组合；正式服务的用户图片安全不是本批新验收 |
| 品牌名、定位、规则、禁用词、参考材料、版本 | `BrandRefs05F.tsx`、`brandStore05f.ts`、`prototypeValidation05f.ts` | R05/R05b/R08：四标签页、真实 Markdown 上传和粘贴、本地保存刷新、双标签事件通过；Markdown 是文本，没有 HTML 渲染器；PDF/DOCX 仍仅模拟解析 |
| 销售商品、品类、备注与 CSV | `Analytics05F.tsx` / `sales05f.ts`、`salesStore05f.ts`、`prototypeValidation05f.ts` | R06/R07：结构有效历史、实际 CSV 上传/预览/导入及刷新均未执行 HTML；CSV 不求值公式。真实 Excel 解析仍不在实现范围 |
| 损坏的三域历史 | `storageValidation05f.ts`、`prototypeSnapshot05f.ts` | R09 七路由不崩溃；原业务37/恢复19另覆盖损坏恢复、存储拒写和关联一致性 |
| 登录返回 URL、账号密码输入 | `DemoLogin05F.tsx`、`demoNavigation05f.ts` | R10/R11/R11b：恶意账户资料在七页和刷新后保持字面文本；返回地址白名单；账号密码确认后不进入存储或 Cookie，不外发；浏览器自动填充/密码管理器行为未验，应只输入合成数据 |
| 会员与本地数据隔离 | `demoIdentity05f.ts`、`demoExecution05f.ts` | 修改 tier 可获得本地固定 Mock，不能作为鉴权。登出撤 Mock 高级入口；独立浏览器上下文不共享草稿。**同一浏览器的演示身份不是独立真实账户，登出不删除经营草稿** |
| 自然语言输入与服务模式 | `Workbench05F.tsx`、`service05f.ts` | 纯静态旧工作台的自然语言区域是固定示例；可编辑服务控件不会在静态模式挂载，不把不可编辑区域写成实际输入验收。完整服务冒烟由原 C12 套件执行 |
| HTML 执行入口 | 产品 `src` 的 TS/TSX/CSS；[扫描原始清单](../evidence/issue58/browser/inventory.json) | 未检出直接 dangerouslySetInnerHTML、innerHTML/outerHTML 赋值、eval/new Function、insertAdjacentHTML。React 供应商内部同名实现不等于应用漏洞；正则扫描不是完整数据流证明 |
| 新标签/下载 | `studio/StudioServicePanels05F.tsx` 唯一应用外开链接使用 `target=_blank rel=noreferrer`；Library 的 Blob 下载 | 固定 Mock data PNG；无用户文本生成的超链接。原件服务 URL 的全部边界和所有浏览器版本仍未穷举 |

`localStorage/sessionStorage` 内容被视为不可信。XSS 若未来成立即可读这些内容，不能因存储在浏览器就称为加密或安全。当前数据不上传，但共享电脑、浏览器插件、手动改存储、下载的文本均有风险；需保持合成演示范围。[OWASP 存储建议](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)。

产物各文件均执行已存在的多信号密钥扫描：私钥、常见供应商凭据、JWT、敏感赋值、会话 Cookie、个人路径、source map 和供应商端点。零命中不证明未知格式密钥绝不存在；构建环境另通过 allowlist 隔离。残留主机字符串分类：`fonts.googleapis.com` 是已批准字体；`www.w3.org` 是 SVG/XML 命名空间；`react.dev` 为框架诊断；`mock.invalid` 是固定 Mock 标识，实测不发送。字体 CSS 引入 `fonts.gstatic.com`。未新增埋点、SDK或后端端点。

[请求记录](../evidence/issue58/browser/network.json)显示攻击阶段没有业务 `/api/` 调用、恶意域请求或合成标记外发；Google Fonts 在该阶段被拦截。记录属于浏览器 request 事件和路由控制，不是网络抓包。平台自身 Cloudflare challenge 不在本地构建中，本轮没有访问公开站点来重验它。真实 Sites 的平台 Cookie、验证流量及最新响应头不能用 localhost 记录替代。

## HTML meta 最小 POC：只有部分收益，未发布

只在测试宿主返回 HTML 时插入以下两项，磁盘上的产品 index.html 不变：

```html
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy"
      content="base-uri 'none'; object-src 'none'; form-action 'none'">
```

R14 真实浏览器分别验证 base/object/form 拒绝和导航 Referer 省略。R15 反例确认：**内联脚本仍然能够执行**，四项 HTTP 响应头仍不存在。因此它不能作为 XSS 修复、出网白名单或 H01 关闭证据；没有 script-src/connect-src 限制，也没有添加 unsafe-inline、unsafe-eval、通配来源或假 nonce。没有用旧 `connect-src 'none'` 破坏平台验证。

七路由控制组/POC 在同一浏览器、固定时间与随机数、相同字体回退条件下截图，7/7 比对差异像素为0。动画只在测试截图阶段冻结，原源码/关键帧未变；这不证明全部动态效果或所有浏览器一致。本机另真实加载当前页面用到的五个字体家族，未出现 CSP violation；其余声明家族和全部中文字符未穷举。CI 为完全免费且稳定的离线模式，不声称执行线上字体测试。

meta 无法提供 `frame-ancestors`、X-Frame-Options 或 nosniff 的原生保护；HTTP Referrer-Policy 和 meta referrer 也不能混称。原生头和策略限制见 [MDN CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy)。React 默认编码是当前防线，CSP 是纵深防御而非安全证明，[OWASP XSS 指南](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)。

**决策：POC 不进入现有 Sites，也不提交为产品补丁。** 真实 Sites challenge 的兼容性 UNKNOWN，尤其表单策略是否影响平台验证未验。后续若考虑采用，须另批私有平台验证并保留原产物回退；本报告不授权这一步。

## 本轮测试与复现

固定 Node24.22.0、pnpm10.34.7、Playwright1.64.1；免费 Mock，无数据库生产连接。

| 本机实际运行 | 结果 | 证据 |
| --- | --- | --- |
| 原始前端、服务端 TypeScript | PASS / PASS | logs/types.log、server-types.log（无诊断输出是正常结果） |
| 原始静态 Vite 构建 | PASS；五文件一致 | logs/build.log、deployed-product-comparison.json |
| 业务 / 本地恢复 / 服务 / CI网络安全 | 37 / 19 / 156 / 7 PASS，0 FAIL | logs/business.log、recovery.log、server.log、ci-safety.log |
| 原静态浏览器关键功能 | 13/13 PASS | logs/browser-functional.log |
| 本批安全专项浏览器 | 20/20 PASS（R01–R17，含 R04b/R05b/R11b） | browser/summary.json、logs/security.log |
| 七页控制/POC截图 | 7/7，0 changedPixels | browser/visual-*.png、summary.json |
| 05F依赖审计 | 所有级别0已知漏洞 | logs/dependency-audit.json；不保证未来无公告 |
| 真实公网9项 | **本轮未重跑** | Issue54当时9/9为历史；本轮13项覆盖对应应用操作，不代替平台公开验收 |

构建保留原有大于500kB的chunk警告；本轮不调整分包或视觉。提交作者/提交者为李斌；隔离仓库无已配置邮箱，按全局规则仅本仓库使用 `bin@localhost`，不改历史。

测试迭代中的失败来自测试脚本：单行输入换行归一化、about:blank 无存储 origin、选到无图历史版本后等待 PNG、未等异步保存即刷新。均修正测试等待/选取，没有改产品绕过失败。R04b 已下载并解码真实 PNG；没有把“点击按钮”记为导出成功。

复现（仓库根，已装固定依赖和 Chromium）：

```sh
node scripts/static-demo-readiness.mjs
node --import ./prototypes/05f/tests/ci-network-guard.mjs --import ./prototypes/05f/tests/register.mjs scripts/static-demo-security.mjs
```

第二条默认离线 **19/19**；本机加 `S58_ONLINE_FONTS=true` 得20项，只允许既有字体域。生成安全证据在 `prototypes/05f/evidence/static-security/safe-artifact/`。CI 从真实 PR head 执行，还运行原 C12、静态宿主、根项目及文档检查；最终 CI 链接/head/conclusion见本 PR Checks和交付记录，不把尚未完成任务写成PASS。文档和静态 CI checkout head，根 pull_request CI 使用平台 merge ref，须核对 head/tree；push根CI直接使用提交。

## 剩余风险与公开条件

| 等级/编号 | 现状 | 建议与停止线 |
| --- | --- | --- |
| UNKNOWN H01 | 原生 CSP/XFO/nosniff/Referrer-Policy 缺口继承前审；本轮未获新原生配置证据 | 不称已修复。缺头不自动证明XSS，但点击劫持、MIME及纵深防护缺口需要用户明确接受，仅合成演示 |
| LOW（仅在合成数据前提下）S01 | 本地身份/额度可篡改，用户输入草稿在同浏览器内共享、持久化可损坏 | 不承诺安全登录、跨账户隐私或云保存；不得输入真实秘密，正式版本必须服务端鉴权与数据隔离 |
| UNKNOWN S02 | 有效同源 assetId、超长存储/浏览器资源耗尽、Safari/Firefox/插件全部组合未测 | 不把有限Chromium语料当穷举；未来启用真实文件或服务必须另做安全验收 |
| UNKNOWN S03 | 当前连接器无法取得Sites，当前权限/挑战/最新头不可复核 | 公开前确认正确账户的owner-only和平台行为；不绕过平台授权、不自动公开 |
| LOW/UNKNOWN H02/H03 | 沿用PR57：当前Pro包含托管；专属余量、超额规则、自定义缓存仍未知 | 零新增消费硬约束不变，不能以API余额少为风险豁免；遇收费停止 |
| LOW S04 | Google Fonts 外联与可用性、IP/Referer等平台级隐私风险；本地meta仅验证部分 | 保留原字体，公开说明外部依赖；不宣称自托管或全部字形验证，不擅自下载替换 |

没有可复现的 HIGH 修复项不等于已通过公网准入。若独立审核发现可利用脚本执行、真实秘密、收费请求、跨用户数据或核心回归，立即 NO-GO，在新获准修复范围处理。ChatGPT先审核代码/证据；用户再明确决定是否接受仅Mock演示风险及是否另行授权公开。

## 交付、缺口与回滚

[版本化证据入口](../evidence/issue58/README.md)包含脱敏原始日志、合成截图、请求清单、文件哈希和源码保护证明。敏感浏览器会话、令牌、真实资料和私有构建中间目录未上传。GitHub CI Artifact保留7天；过期后不能用摘要冒充原始CI，应按授权重新生成。没有需用户另传的本机关键证据，本轮不要求完整ZIP。

回滚：本批仅测试、CI、文档/证据，必要时在本分支追加 revert 提交即可，无数据库迁移和站点回滚动作。禁止 reset/强推旧分支或删历史资料。本轮未调用Sites保存/部署/权限变更工具，未启用真实API/支付，也未合并任何PR。
