# 云笔工坊AI｜Issue #62 原 Sites 匿名公网验收

作者：李斌｜2026-10-27（北京时间）｜状态：限定范围演示可访问；H01未修复；待 ChatGPT 独立审核。

## 结论

**全新、未登录 ChatGPT 的 Chromium 已真实访问原网址并完成主要交互，可以确认为公众可打开的静态固定 Mock 演示站。不是正式 AI/SaaS 生产验收。**

原网址：[云笔工坊AI](https://yunbi-ai-05f-demo.deepsnipe131.chatgpt.site/)。本轮没有改变访问权限、重新部署、创建第二个站点、调用 Sites 管理工具或启用真实服务。模拟登录、会员和数据只写入本次隔离浏览器存储，未修改线上程序或用户历史浏览器资料。

[验收矩阵](../evidence/issue62/acceptance-matrix.json)：**15 PASS、4 FAIL、3 DEFERRED**。15项为本轮功能/公开访问/资源与网络的分组测试；4项FAIL是实际缺少四个HTTP安全响应头；3项DEFERRED为部署元数据、多浏览器/完整动态视觉、账户专项额度。补充HTML分析和品牌终态截图不重复计数。不能把15项通过缩写成“全部安全通过”。

## 1. 基线、身份与执行环境

完整读取 [Issue62](https://github.com/bin0404/marketing-copy-generator/issues/62) 和 [PR61独立审核](https://github.com/bin0404/marketing-copy-generator/pull/61#pullrequestreview-5662434788)。独立克隆分支 `audit/05f-public-anonymous-acceptance`，基于 PR61 `443b63a2df279323b75ead265e6745ce49ee0b40`、tree `97c8c8eb35bc89bfa6417ccdb0333b01943bb5b6`。新 Draft PR 堆叠到 `audit/05f-sites-account-handoff`，不改历史分支/main。

用户明确批准运行 Playwright 全新匿名 Chromium。Node24.22.0、Playwright1.64.1、Chromium156.0.8078.4；主测试北京时间 **13:17:30–13:18:08**，JSON保留UTC时间。每个主测试浏览器上下文在首次导航前验证 **0 Cookie、0存储来源**，没有导入 storageState、登录态或用户目录，也未登录 ChatGPT；模拟账号仅是被测网站本地状态。它与此前原所有者内置浏览器完全分开。

主运行视窗1600×1400，浏览器减少动画偏好用于稳定截图，原产品动画文件不变。不改用户VPN/系统网络，不设置代理、忽略TLS、修改User-Agent伪装、导入Cookie或绕过挑战。仅放行原站与既有两个Google Fonts域；意外业务API或其他外联会在发送前中止并终止测试。本轮拦截数0，因此没有靠阻断真实请求得到假通过。平台同源验证脚本正常执行。

复用 PR55 的实测操作，新增匿名初态、字体、资源哈希、API探测及脱敏网络采集。脚本是本批证据，未修改产品或CI源代码。[275个非文档文件保护记录](../evidence/issue62/protected-tree.json)全部blob/mode未变；产品子树与PR46原样。作者/提交者李斌，隔离仓库未配置邮箱，按规则仅本仓库用 `bin@localhost`。

## 2. 真实浏览器功能结果

直接证据：[原始执行日志](../evidence/issue62/browser-run.log)、[主测试摘要](../evidence/issue62/browser/summary.json)、[测试脚本](../evidence/issue62/public-acceptance.mjs)。

| 检查 | 实际结果 |
| --- | --- |
| S00 首页 | 无ChatGPT登录即加载，看到05F入口，仍在原域名，无登录跳转 |
| S01 七页 | `#/fusion`、`#/fusion/studio`、`#/fusion/analytics`、`#/fusion/brand`、`#/fusion/library`、`#/fusion/account`、`#/fusion/plans`全部加载；逐页刷新、浏览器后退/前进通过；另已测根首页 |
| S02 模拟登录 | 按登录先进入独立页面，仍为guest；输入合成账号/口令后确认才为free，输入不进入local/sessionStorage；另测留空确认。不是ChatGPT登录或正式认证 |
| S03 模拟会员 | 进入Plans/选专业或商家均不会立即开通；确认后才切换；年付329/899显示通过，确认前按钮状态与原流程一致，不创建订单/付款 |
| S04 固定PNG | 高级免费Mock交付可解码图片；SHA-256与仓库16×16固定PNG完全一致。它是演示占位图片，不是真实AI生图或质量效果证明 |
| S05 固定文案/方案 | 结果明确标注固定Mock，文案及营销方案均能操作返回；本项“copy”指文案，不冒称已重跑所有平台剪贴板专项 |
| S06 登出 | 恢复guest，高级图片入口拒绝当前身份，无结果交付 |
| S07 P02 | 用2026-10-18、金额256、销量2、订单1的合成记录实际录入，快照289条；刷新/同上下文新标签保留，独立匿名上下文没有此快照 |
| S08 P03 | UI新建“Issue62合成品牌”，刷新和新标签仍显示，存储快照一致 |
| S09/S14 网络与异常 | 0应用pageerror、0console error、0请求失败、0意外拦截、0应用真实API/支付/供应商请求；安全探测单独统计 |
| S10 浏览器隔离 | 新独立上下文不继承P03合成品牌或会员身份。不能推广为同浏览器真实账户隔离 |
| S11 字体 | 实际Google Fonts CSS/字体文件200；加载Bodoni Moda、JetBrains Mono、Noto Sans SC、Noto Serif SC、ZCOOL XiaoWei。非全部声明家族/全部字形穷举 |
| S12 来源 | JS/CSS/favicon/robots四项逐字节SHA相同；HTML有平台插入差异，详见下节，不伪称五项直接相等 |
| S13 API | 有限GET及一条空POST均为真实404；不是SPA假成功，详见HTTP表 |

[七页截图目录](../evidence/issue62/browser)；品牌初次截图捕获原有短暂加载骨架，保留原图，并增加[加载完成截图](../evidence/issue62/browser/route-4-online-loaded.png)及[状态记录](../evidence/issue62/brand-loaded.json)，0 skeleton、新建按钮启用。补充品牌截图使用独立默认1280×720视窗与默认动效偏好，不做跨尺寸像素比较。没有为截图修改CSS或取消原加载逻辑；主功能S08已实际完成新建、刷新和恢复。

截图记录当前视觉，不声称本批对Figma原图进行了全设备像素比较或完整动画验收。Plans灰度线框、Mock固定图片、历史示例身份仍属原已审核表现。

## 3. 线上内容与平台验证差异

[资源比较](../evidence/issue62/browser/asset-comparison.json)逐文件记录响应来源、字节数、SHA-256、MIME和缓存，与 [PR55五文件来源清单](../evidence/issue54/source-provenance.json)对比：

| 文件 | 字节 | 当前比较 |
| --- | ---: | --- |
| assets/index-CiQu_S2Y.js | 977801 | SHA相同；实际浏览器响应 |
| assets/index-BJ6gZZSG.css | 226374 | SHA相同；实际浏览器响应 |
| favicon.svg | 3235 | SHA相同；匿名上下文HTTP GET |
| robots.txt | 26 | SHA相同；匿名上下文HTTP GET |
| index.html（根路径） | 1887，历史949 | 整体SHA不同，不以文件名推断版本 |

[HTML差异核查](../evidence/issue62/html-provenance.json)确认：历史949字节原文保留，一个位置新增938字节，新增1个script标签，包含 `/cdn-cgi/challenge-platform/` 与Cloudflare参数标记；结合实际同源请求，判断为平台验证注入。动态参数使不同请求HTML SHA不同。该判断不是Sites后台部署记录。插入内容、参数、Cookie不上传，仅记录长度、哈希和布尔特征。首次辅助计数对“插入片段”数script标签有边界歧义，已改为完整HTML标签数量之差后复核；旧诊断保留 `html-provenance-attempt1`，没有改产品或主测试结果。

主运行记录平台验证 **6次script GET、3次XHR POST**，路径动态部分脱敏。它们不是应用业务请求；不能说“网页没有任何网络请求”。站点域51个、Google Fonts CSS域14个、字体域539个请求事件（多路由/多上下文合计，不等同独立资产数或实际计费量）。没有为避开挑战添加域白名单、改脚本、取所有者Cookie或放宽浏览器验证。

当前新账号仍没有原站编辑权限，**精确已部署version、deployment ID、source Commit仍UNKNOWN**。四项资源哈希一致及HTML保留原文是内容一致证据，不能据此补造后台元数据。前序PR59的密钥/输入安全测试仅作为同产品哈希范围的历史依据，本批没有重新执行完整XSS语料或宣布不存在所有未知密钥。

## 4. 实际HTTP结果与H01

[浏览器响应记录](../evidence/issue62/browser/browser-responses.json)、[API样本](../evidence/issue62/browser/http-probes.json)、[初始独立HTTP读取](../evidence/issue62/http-initial.json)。全部只保留指定安全头、MIME、缓存、状态、长度/哈希；没有Authorization、Cookie、Set-Cookie、IP地址、查询参数或挑战载荷。

| 对象 | 实测 |
| --- | --- |
| 首页/JS/CSS/favicon/robots | HTTP200，分别text/html、text/javascript、text/css、image/svg+xml、text/plain |
| GET `/api/05f/session`、`/api/05f/login`、`/api/05f/orders` | 404，空响应，不返回业务成功 |
| GET `/.env`、`/.git/config`、`/issue62-missing-page` | 404，空响应 |
| POST `/api/05f/issue62-audit-probe` | 404，空响应。仅向未实现的审计路径发送一次无凭据、无body请求；没有POST到登录、订单、支付或生成接口 |
| CSP | **缺失，FAIL**；Report-Only亦未见，不具有原策略浏览器强制限制 |
| X-Frame-Options | **缺失，FAIL**；无原生防嵌入保证 |
| X-Content-Type-Options:nosniff | **缺失，FAIL**；正确MIME不等于已启用nosniff |
| Referrer-Policy | **缺失，FAIL**；未用meta冒充响应头 |
| 静态文件缓存 | `public, max-age=0, must-revalidate`，不是一年immutable |
| 404样本 | 未见四项目标头；不推定其他未知路径/方法都相同 |

H01仍未修复。缺头不是已经遭到利用的证据，但静态Mock限定风险评估通过不代替正式生产防护。当前只是用户已公开的合成面试演示；不输入真实密码、客户/经营资料，不能用本地演示身份做鉴权。本轮没有部署meta CSP、Worker、代理或任何修复，不把测试的网络中止规则当网站自身防护。

## 5. 交付、复现、未测与下一步

本批新增/修改仅 docs 内报告、可复现只读脚本、11张截图及脱敏JSON/log；同步现行方案/手册/CHANGELOG/BACKLOG/决策和历史。正文源码、CSS、Logo、字体、动画、服务端、依赖、CI工作流不变。原main和PR61保留，新报告等待独立审核。

免费复现：仓库有已安装Playwright依赖/Chromium时执行下列命令。脚本默认使用 `prototypes/05f/node_modules/playwright`；本机复用了既有1.64.1安装，未安装付费服务。**会对原公网网址执行合成浏览器测试**，不在未授权任务中自行重跑。

```sh
node docs/evidence/issue62/public-acceptance.mjs
node docs/evidence/issue62/html-provenance.mjs
node docs/evidence/issue62/brand-loaded.mjs
node scripts/check-developer-docs.mjs
```

GitHub复用本分支的既有免费文档/根项目CI；精确HEAD/tree、运行链接和实际结论见本Draft PR。公网主测试是**本机匿名Chromium**，不冒称由GitHub Actions执行。根CI是根旧D测试、类型和构建，不等于Sites生产验证；本批未无必要重跑05F后端全部回归。没有使用真实AI、支付、生产数据，未新增购买/绑卡/升级；Sites配额/账单未取得，不能承诺永久免费。

[证据README](../evidence/issue62/README.md)、[文件大小/哈希清单](../evidence/issue62/MANIFEST-SHA256.json)、[本地文档检查](../evidence/issue62/local-docs.json)。GitHub可取得本批脱敏截图、原始测试输出、检查脚本与CI，不需重复上传ZIP。平台精确元数据及账号配额不是本机独占证据，而是尚未有权取得的缺口。

下一步：ChatGPT独立审核是否满足“合成Mock面试演示”范围。H01继续跟踪，原账号接管问题仍未解决；后续站点修改/发布必须由有权所有者在另批范围执行。没有新的高危迹象需要自动关闭站点；本轮也无权变更受众。回滚本报告可新建纠正/revert提交，不重置历史、不删除原站；隔离测试浏览器关闭后合成数据随上下文销毁。
