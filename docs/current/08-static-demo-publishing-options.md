# 云笔工坊AI｜静态免费演示发布决策包

作者：李斌

授权：[Issue #45](https://github.com/bin0404/marketing-copy-generator/issues/45)。官方资料查询日期：2026-10-26（北京时间）；交付核对日期：2026-10-27。核查基线为 [PR #44](https://github.com/bin0404/marketing-copy-generator/pull/44) 的 Commit `10560e04669380b9f34ae0d1508418d42f22444d`、Git tree `ecbc9f2d737f71a05322fe003a3b83ca95a10a01`。新隔离分支 `docs/05f-publishing-options`，堆叠 base 为 `audit/05f-static-host-policy`。本批只修改 Markdown；没有部署、开通账户、购买资源、绑定域名、提交备案、下载字体或启用后端。

## 1. 一页决策摘要

**当前建议：继续本地演示，优先确认大陆托管资格与同字体自托管方案，再决定是否批准公开静态演示。现在不具备直接上线的充分证据。** 这不是继续开发正式会员或 AI 服务的建议。现有免费演示已经能展示确认式登录、会员开通、固定 Mock（模拟）高级功能和本地恢复；公开访问所需的网络、费用、备案和字体条件仍未验收。

| 选项 | 用户能获得什么 | 费用与门槛 | 对现有设计的影响 | 当前建议 |
| --- | --- | --- | --- | --- |
| A：大陆静态托管＋受控 CDN，保留原字体外链 | 将来可分享网页链接；仍只有本地演示身份、数据和固定 Mock | 托管可能免费或按量收费；需核实备案、域名、账号资格与安全能力 | 不改当前 CSS，但外链失败可能显示系统回退字体 | 有条件候选；不能因网页能打开就宣布视觉保真 |
| B：A 的静态托管＋国内自有同字体资源 | 减少 Google 字体链路依赖，有望更可控地保持视觉 | 增加字体授权核对、存储/CDN流量、版本维护和保真验收成本 | 目标是同字体、同布局、同动画；必须先获用户/Figma批准，实际效果待验 | 面向大陆长期演示优先研究；本批不下载、不修改 |
| C：不部署，继续 localhost 演示 | 保持现有已验流程，交接代码与 CI 证据 | 没有新增云托管、域名费用；仍有本机维护成本 | 原视觉文件完全不动；本地字体受阻验收不代表在线字形已验 | 当前可维持的状态；不是可供公众访问的网站 |

A/B 是发布路径，下面三家是可选实现，不是一家供应商对应一个选项。香港或国际节点只说明资源地理范围，不保证大陆直连表现；把字体搬到国内也无法弥补境外主 HTML/JS 不可达。没有任何候选已通过本项目大陆移动、联通、电信无 VPN 实测。GitHub Pages、境外 CDN、Figma 分享链接也不在本报告中获得这种保证。

选择顺序建议：先确认主体、已有域名/备案及可接受的月度费用上限；再选择满足安全规则的托管；再决定保留外链还是批准同字体治理；最后另批真实环境验收和部署。缺少任一门槛时保留 C。对非技术用户，“免费托管”不等于域名免费、不需要备案或不会超额收费；“CDN”是缓存分发网络，不是后端服务，也不是访问密码。

## 2. 官方事实与候选比较

以下“已核实”仅表示读取到了官方文档，不表示本账号可用、合同保证或生产实测。所有来源于上述查询日；金额保留原币种，不推算汇率。个人/企业账户、国内站/国际站、活动时间、地域和具体产品必须匹配，不能混用额度。未登录任何候选控制台，绑卡、实名、账户余额、合同主体等账号级条件均未实际验证。

### 2.1 免费额度、费用与地域

| 候选 | 官方已核实事实 | 未核实／不能据此推断 | 适合本项目的判断 |
| --- | --- | --- | --- |
| EdgeOne Pages 文档当前展示为 EdgeOne Makers | 定价页显示免费 `$0/月`；商业版报价需询价。免费限额页列出每站点合计5 GB、40项目，每项目20000文件、单文件25 MB、每月500构建、1并发，200自定义域名及免费SSL支持 | 这两页未给本静态候选可承诺的月流量/请求计费数值及将来超额单价；商业化前宽松处理不等于永久免费无限或费用硬封顶。绑卡要求、免费版当前账号大陆区域资格、日志保留/导出费用待确认；不能套用另一个EdgeOne加速套餐的50 GB | 当前5文件包在列明的尺寸限制内；仅作为低费用候选，不能据此批准上线。来源：[定价](https://pages.edgeone.ai/pricing)、[配额](https://pages.edgeone.ai/document/limits-and-quotas) |
| CloudBase 静态网站托管 | 当前官网列免费体验3000点/月；个人版限时价¥19.9/月、40000点。免费环境有账号资格及手动续期要求，不支持直接加购/按量；不是永久无条件额度 | 当前账号兑换资格、优惠结束日期和续费原价、是否需绑卡未确认；旧WH宣传的一月1 GB/5 GB不能叠加到资源点套餐。官网价目完整抓取曾超时，金额由官方搜索索引及FAQ交叉查证；购买页价格/资格没有取得可读完整证据 | 上海静态托管与新加坡环境均有文档支持；选上海不等于已证明实际访问节点都在大陆。来源：[官网套餐](https://cloudbase.net/pricing)、[官方FAQ](https://docs.cloudbase.net/quick-start/resource-point)、[资源点规则](https://cloud.tencent.com/document/product/876/127357)；旧宣传仅用于识别差异：[WH](https://cloud.tencent.com/product/wh) |
| 阿里云 OSS＋CDN | OSS按存储、请求、出流量等分别计费，资源包用尽转按量；新用户实名且未开通过OSS才可能领取试用。CDN中国内地首档0–10 TB下行¥0.24/GB；静态HTTPS每月前500万次免费，超出¥0.05/万次 | 未确认本账号试用资格/具体额度、绑卡/余额前提及选定地域OSS最终报价；不把帮助页的标准存储示例单价当本账号订单报价。海外/HK费率不能用大陆单价代替；域名、证书运维、日志及可选防护另计 | 控制项较多，维护成本也高；不作为“绝对免费”方案。来源：[OSS计费](https://help.aliyun.com/zh/oss/billing-overview)、[试用资格](https://help.aliyun.com/zh/oss/free-quota-for-new-users)、[CDN费率](https://help.aliyun.com/zh/cdn/product-overview/billing-rules-of-basic-services)、[HTTPS计费](https://help.aliyun.com/zh/cdn/product-overview/billing-of-https-requests-for-static-content/) |

CloudBase 上海资源点表列静态流量210点/GB、静态存储3.94点/GB/天；基准1000点对应¥1。若走新版HTTP网关/边缘加速路径，则网关请求、流量及日志另有计费项，不能直接把静态流量单价当全部成本。资源点统计可能延迟至2天。[官方计费表](https://cloud.tencent.com/document/product/876/127357)与[静态域名通过网关接入说明](https://docs.cloudbase.net/service/access-static-hosting)需要在未来获批选型时一起核对；本批未开通网关、数据库、身份认证或AI服务。

上述公开价目对本报告有证据，**用户最终账单、域名购买价、日志总费、硬停机能力及超额最大损失没有证据，不填猜测数字**。阿里云CDN/OSS均有出账延迟，余额或告警不能直接保证零超支。[CDN计费概述](https://help.aliyun.com/zh/cdn/product-overview/billing-overview)、[OSS计费概述](https://help.aliyun.com/zh/oss/billing-overview)。

### 2.2 域名、HTTPS、备案、回滚与访问控制

| 候选 | 已核实的官方能力/条件 | 本项目仍待确认的门槛 |
| --- | --- | --- |
| EdgeOne Pages/Makers | 自定义域名可关联生产/预览环境，指向该环境最新成功部署；大陆或含大陆加速区域要求域名先备案。域名管理需所有权验证与CNAME；SSL见配额表。[域名文档](https://pages.edgeone.ai/document/custom-domain) | 免费账户可选的地域组合、默认域名的分享寿命/大陆限制、静态部署版本回滚保留期、整站原子切换及CDN失效时间未取得充分证据；不能把[EdgeOne站点配置回滚](https://edgeone.ai/document/67719)当Pages五文件内容回滚。免费安全规则有限，不能代替完整PR44安全验收 |
| CloudBase | 静态托管提供CDN、HTTP/HTTPS、自定义域名；新版域名统一由HTTP网关管理。[概述](https://docs.cloudbase.net/hosting/introduce)、[域名链路](https://docs.cloudbase.net/service/access-static-hosting)。官方CLI文档有目录发布校验、先备份及失败恢复、入口最后上传；备份需自行维护。[CLI说明](https://docs.cloudbase.net/cli-v1/hosting) | 默认域名限制页本次读取失败，不能作为稳定分享地址保证。CLI失败回滚不等于跨CDN原子发布；需防止备份前缀公开、保留旧hash资源，不默认清理旧文件。静态源站的接入备案、证书续期、网关附加费用和所有控制项资格待核 |
| 阿里云 OSS＋CDN | OSS静态网站支持自定义域名；大陆Bucket绑定域名需备案，默认OSS域名可能强制下载HTML。文档建议版本控制帮助回滚、CDN更新后必要时刷新缓存。[静态托管](https://help.aliyun.com/zh/oss/user-guide/static-website-hosting/) | 必须区分对象版本恢复、CDN规则恢复和整站内容发布：单对象版本控制不能证明五文件切换原子性。证书申请/续期与收费资格、源站绕过防护、CDN自定义头/错误码/Method策略组合需目标套餐验证 |

腾讯云备案资源文档要求TCB资源剩余有效期大于6个月并开启固定公网IP；因此不能假定免费体验环境能够承担新备案。仅使用境内CDN/EO且域名已有备案，与同时使用源站类产品的接入要求不同；实际Pages/静态实例归类需接入商确认。香港/境外资源不适用其境内备案资源资格，**不是豁免全部中国法律义务的结论**。[腾讯云备案云资源](https://cloud.tencent.com/document/product/243/18908)。本项目是否已有合格域名和主体尚未核实，任何付费备案资源前提都须用户另批。

CloudBase官方列Referer、IP黑白名单与单IP限频；这有助于控流，但Referer可伪造、共享IP可能误伤，不能当账户认证或费用封顶。[安全配置](https://docs.cloudbase.net/hosting/security)。所有候选的访问日志可能包含IP等请求信息；不能把“前端无数据库”写成“没有个人信息处理”。日志地区、字段、保留期、删除权限、供应商分包商与访问审计仍须用户/专业顾问确认。

### 2.3 如何选择供应商

若已有备案域名且免费账号确能使用所需大陆规则，先评估 EdgeOne Pages/Makers；若更重视可读计价和大陆静态资源管理，比较 CloudBase，但必须补齐网关计费与CSP等能力；若愿意承担多项配置维护，OSS＋CDN可作备选。**这是基于上述资料的条件式建议，不是服务开通指令。** 任何一家不能满足第5节的拒绝规则与回滚要求，就不进入部署。免费价目不是优先于安全和已确认视觉的理由。

## 3. 当前包的容量与访问成本模型

沿用PR44确认未变的[五文件清单](https://github.com/bin0404/marketing-copy-generator/blob/10560e04669380b9f34ae0d1508418d42f22444d/docs/current/evidence/issue41/build-inventory.json)：CSS226374、JS977801、SVG3235、HTML949、robots26字节，总计 **1,208,385字节**（约1.208 MB十进制／1.152 MiB）。原清单的commit字段属于Issue41历史，本轮没有重建；PR44已验证内容hash一致。本轮不把它改成新构建记录。五文件清单序列化hash为 `75bbbb1e84da162e5425543d764dfa1a4d090eb097bda53124dc01bd69697645`。

设 `N` 为用户另行提供的月度完整冷加载次数，`B=1,208,385` 为保守的五文件原始字节总量，`F` 为将来获批自托管字体的实际加载字节数（当前未知），`R` 为重复请求及协议/重传等附加流量。粗估本站下行 `T ≈ N×(B+F)/10^9 + R` GB。该式按十进制示例，供应商账单单位需复核；压缩可能降低实际传输，协议/重试和恶意访问会增加。robots并非每次浏览请求、favicon也可能缓存，不能据“五文件”断言每次访问恰好五次请求。

仅用于理解数量级：假设1000次完整冷加载、没有自托管字体且暂不计R，原始字节约 **1.208385 GB**。这不是实际DAU或预算承诺：

- CloudBase若账单确实只按上述静态两项计量，30天、一个版本约消耗 `210×1.208385 + 3.94×0.001208385×30 ≈ 253.904点`。3000点不能全部预分给流量，域名链路、日志、其他共享资源和未来字体都可能占用。此示例只作比较，不推导确定可承载人数。
- OSS＋CDN只算中国内地首档CDN下行约 `0.24×1.208385 ≈ ¥0.29`；**不是月总价**，还要OSS存储/请求/回源出流量、域名、证书维护及可选日志。HTTPS请求按上节独立额度计算，流量包不抵HTTPS费用。
- EdgeOne尺寸余量充足，但不能从5 GB存储推导月流量上限，也不能用商业化前宽松配额承诺以后零费。费率条件见第2节官方链接。

浏览器缓存命中可减少下行；CDN命中只减少回源，不消除CDN向访客的出流量。保存多个版本增加存储；回滚保留旧hash资源也要计量。数据保存在浏览器的作品/销售/品牌内容不会自动变成云端资产流量；Mock图片已在候选资产中，不是另行调用生图API。

控费建议仅待批准：明确月预算、预警阈值、停止服务负责人和停止时间目标；保持自动升级、自动充值和未知付费附加项关闭；监测流量/请求/日志/构建次数，遇异常先撤销公开访问而非自动加预算。需要供应商明确可执行的阻断能力及账单延迟安全余量，单靠告警、robots或IP限频不能保证硬封顶。未确认硬边界时，选择 C 或接受用户明确批准的有限风险，不能默认继续计费。

## 4. 字体与其他外部依赖

### 4.1 已确认事实与缺口

原[CSS](https://github.com/bin0404/marketing-copy-generator/blob/10560e04669380b9f34ae0d1508418d42f22444d/prototypes/05f/src/index.css)仍声明8个家族、`display=swap`：Noto Sans SC（300/400/500/700）、Noto Serif SC（400/600/700/900）、ZCOOL XiaoWei（regular）、Bodoni Moda（normal/italic，opsz6–96，wght400–800）、JetBrains Mono（400/500/700）、Doto（600/800）、Manrope（400/500/600/700）、Unbounded（400/600/800）。本轮逐项只读核对，未下载任何字体二进制。

[PR44字体文本清单](https://github.com/bin0404/marketing-copy-generator/blob/10560e04669380b9f34ae0d1508418d42f22444d/docs/current/evidence/issue43/font-license-inventory.json)记录OFL元数据与许可blob，不能代表Google CSS实际下发文件版本。上游版权主体/年份差异保留，第三方字体作者不能改成李斌。OFL允许附条件使用/嵌入/再分发，需保留许可与版权，不能单独售卖字体；修改/子集化/格式转换与保留名称须逐项判断。[SIL OFL正式文本](https://openfontlicense.org/open-font-license-official-text/)。没有具体文件及随附许可就不宣布本项目字体商业许可全部通过。

| 域或资源 | 类型 | 已有证据与本批结论 |
| --- | --- | --- |
| fonts.googleapis.com | 实际浏览器样式请求 | PR44沿用阻断测试，原preview曾记录14次请求被拒；功能可操作，不证明字形一致。此数不是本轮新增网络测试 |
| fonts.gstatic.com | 潜在次级字体请求 | 上游CSS被阻断，未取得真实font URL/版本/hash，未实测；不能写成已下载或已通过大陆网络 |
| mock.invalid | 构建内Mock占位字符串 | 高级演示换为本地固定PNG，历史正常流程无请求 |
| react.dev、www.w3.org | 错误帮助字符串、XML/SVG命名空间 | 不等于浏览器实际外联；后者也出现在固定data图片中 |
| googletagmanager.com | 构建插件可选分析能力 | 当前site配置未启用，产物无注入；后续配置变化须重新审计 |
| api.apimart.ai、api.deepseek.com | 服务端未启用供应商 | 非静态候选运行入口，不能挂载到演示域名 |
| upload.apimart.ai、cdn.apimart.ai | 服务端资产下载白名单 | 仅未来真实服务链路；不属于当前静态页面CDN依赖 |
| favicon.svg、固定PNG、data/blob预览 | 本地/内嵌资源 | 包内资产或浏览器本地对象，不代表云端上传；用户输入不可作为公开站点素材自动发布 |

证据：[PR44冻结外联/字体报告](https://github.com/bin0404/marketing-copy-generator/blob/10560e04669380b9f34ae0d1508418d42f22444d/docs/current/07-static-host-policy-readiness.md)、[静态请求地图](https://github.com/bin0404/marketing-copy-generator/blob/10560e04669380b9f34ae0d1508418d42f22444d/docs/current/06-static-demo-release-readiness.md)、[资产策略](https://github.com/bin0404/marketing-copy-generator/blob/10560e04669380b9f34ae0d1508418d42f22444d/prototypes/05f/server/assets.ts)。本轮只查文档，没有运行应用公网可达性测试。

### 4.2 字体决策流程（本轮均不实施）

| 方案 | 成本/性能与隐私 | 保持视觉的必要条件 | 批准后验收 |
| --- | --- | --- | --- |
| 保留Google Fonts | 无本项目新增字体存储；仍有外部链路、缓存/版本漂移和请求信息处理。Google说明接收字体请求所需IP；不能写成完全没有数据外发。[Google说明](https://fonts.googleblog.com/2022/11/your-privacy-and-google-fonts.html) | 用户接受风险，真实目标网络能加载所需字形；CSS声明和computed family不是已使用字体证明 | 移动/联通/电信无VPN、冷热缓存、断网/超时、字体实际加载/渲染确认、中文与动画对照 |
| 同字体自托管或自有国内镜像 | 消除直接向Google请求的链路，但新增版本维护、CDN/存储和许可工作；体积未知，不能声称更快或零费 | 获用户/Figma授权，固定实际版本、字重、轴、字符范围、格式及SHA-256；原family、字距、行高、换行、Logo和动画效果不变 | 同OS/浏览器/视口逐页对比P01–P05、Studio、Plans；覆盖中文常用/生僻/标点、数字、中英混排、多行溢出、实际加载、字体切换布局偏移与动态录屏；任何差异交用户/Figma复核 |
| 未经控制的第三方镜像或系统替代字体 | 镜像可能再次漂移或外联，替代字体可能改变排版 | 没有版本/许可/供应链证据，不能以“国内域名”代替审查；替代属于视觉变更 | 本轮不推荐自动采用；需新的明确设计与安全授权 |

同字体治理的可执行先后顺序：授权获取文件 → 核对8家族真实文件/许可并固定hash → 评估中文分片、字体轴、缺字与资源费用 → 在隔离分支作最小资源引用修改 → 重跑泄漏/CSP/中文/七页视觉及实际动画验收 → 用户/Figma确认 → 另批部署。不能先下载再补批准，也不能仅因同名字体就保证同版字形。字体不可确认时，维持原CSS并记录风险。

## 5. 已验localhost规则如何映射到未来托管

[PR44独立审核](https://github.com/bin0404/marketing-copy-generator/pull/44#pullrequestreview-5654286449)通过的是localhost测试夹具和免费CI。下表是未来宿主的**验收需求**，不是可上传生产的配置文件；不能把fixture直接监听公网。产品采用hash路由，`#/fusion/studio`和`#/fusion/plans`由浏览器解析，不需要把所有未知HTTP路径改写到首页。

| 控制与本地已验证行为 | 官方能力线索 | 未来部署门槛（均生产未验证） |
| --- | --- | --- |
| `/api/05f`、auth/支付/未知路径GET/HEAD404，写方法405，错误no-store，不回退200 HTML | CloudBase有错误页/路由；OSS教程与EdgeOne例子有SPA回退，不能直接采用 | 明确拒绝API和真实后端，验证GET/HEAD/POST/OPTIONS、编码/双编码/穿越/隐藏文件/备份/map、非hash `/fusion/studio`；任意200首页或后端联通即阻断 |
| Host白名单、伪Forwarded不提权、外Origin拒绝 | EdgeOne构建路由文档有host/method匹配；CloudBase有IP/Referer控制；这些不是同一个控制 | CDN前后Host、源站绕过、SNI、重复Host、默认域名/预览域名、Origin、CONNECT/upgrade需实际核验；供应商归一化差异须独立审查 |
| MIME、nosniff、CSP、DENY、no-referrer、权限限制 | 阿里CDN支持CSP等出站头；EdgeOne文档支持响应头；CloudBase本次资料未充分证明任意安全头能力 | 不能假定支持即生效；根HTML、错误和304都验收。沿用脚本self、connect-src none、Google样式/字体限定、仅style属性现有inline需求；不得放宽脚本unsafe-inline/eval或改视觉补洞 |
| HTML/favicon/robots no-cache+ETag；hash JS/CSS一年immutable；错误no-store | CloudBase文档区分浏览器/节点缓存；阿里明确出站Cache-Control不决定CDN内部缓存 | 两层缓存分别配置、实测304/旧ETag、错误不缓存、发布后失效和旧资源保留；不能只检查响应头 |
| 5文件白名单及hash；无Key/数据库/正式服务 | 各平台支持静态输出，但也附带函数/AI/认证能力 | 仅发布获批05F静态输出，不选根D、不上传整库/env/map/测试/备份；不生成云函数、API转发或生产workflow |
| 本地无真实HTTPS/HSTS、CDN原子发布实测 | 各候选有HTTPS线索，部分有版本/恢复机制 | 精确域名/证书链/自动续期/TLS；HSTS范围另审，不默认preload/includeSubDomains。保留版本清单，资源先就绪、入口最后切换，实际回退后仍可加载旧hash；没有证据不得称原子发布 |
| robots/noindex、无SW；Mock和本地存储正常 | robots只是爬虫指引 | 不当访问密码；私密评审需另外的边缘访问控制授权，不能用演示登录防公网访问。公开说明须用户批准，不能偷偷改UI |

能力来源：[EdgeOne构建输出规则](https://pages.edgeone.ai/document/building-output-configuration)、[CloudBase缓存/错误页](https://cloud.tencent.cn/document/product/876/123943)、[阿里CDN出站头](https://help.aliyun.com/zh/cdn/user-guide/create-a-custom-http-response-header)。EdgeOne该文档的status明确配Location作重定向，而且涉及全栈构建路径，**不能据此断言纯静态免费项目支持任意404/405**；需要单独验证。能力缺口也不能自动引入收费边缘函数。若原控制不能无损实现，回到用户/ChatGPT评审方案。

## 6. 运营、安全与合规准入

纯静态演示没有真实邮箱注册、订单、云端数据库或真实生成；后端源码中的 `/api/05f/auth/register`、`/api/05f/auth/login` 等接口保留但不得挂载。本地WebStorage身份/会员可被用户修改，不是认证或付费凭据；同origin的数据受浏览器存储、清理、私密模式与配额影响，换域名/设备不自动迁移。演示账号密码不应要求真实资料，不能以“登录成功”暗示开通正式账号。未来增加任何API、收集上传、统计或支付都要重开安全/隐私审查。

| 领域 | 部署前需要确认与保留的证据 | 当前状态 |
| --- | --- | --- |
| 技术 | 精确Commit/tree和五文件清单、05F构建模式、全部阻断规则、目标HTTPS/CDN/缓存与回退结果、字体与三网无VPN实测 | 只有本地范围已验；目标环境未验证 |
| 运营/成本 | 主体与责任人、共享范围/时间、预算/告警/停服责任、域名证书续期、日志期限、用户反馈与故障回退流程 | 待用户决定；没有自动购买或升级授权 |
| 隐私 | 说明浏览器本地保存/删除限制；列托管商与字体请求数据、地区/保留/访问权限；评估外部请求和可能跨境处理 | [个人信息保护法](https://www.samr.gov.cn/wljys/gzzd/art/2023/art_3ef1e889c1e644d4b65b5f5c7f432386.html)要求明确目的、必要范围及透明规则；实际法律基础/告知/跨境条件待用户与专业顾问确认 |
| 备案/网站性质 | 确认个人或企业主体、经营性判断、域名实名/接入条件、ICP备案及其他可能适用手续；涉及备案展示位置先获视觉批准 | [工信部备案办法](https://www.miit.gov.cn/gyhxxhb/jgsj/cyzcyfgs/bmgz/xxtxl/art/2024/art_84a0cfa0ebd049bbbe751dca9a008e56.html)为依据；免费静态不是自动免备案，未申请/未受理 |
| 生成内容标识/素材许可 | 识别公开样例是否AI生成，核对既有标识、复制/导出处理与图片/Logo/字体授权；未来真实生成另评估 | [网信办标识办法发布说明](https://www.cac.gov.cn/2025-03/14/c_1743654685899683.htm)及所链正式办法；固定Mock不自动证明不适用或已合规，不直接加水印改视觉 |

以上是查证来源与适用性待办，不替代法律意见或政府受理结论。公开演示不应展示真实个人、商家、销售数据或秘密；禁止把本机历史119个验收文件、会话数据库和私人日志上传站点。新增告知、备案号或标识若影响现有界面，须用户/Figma另批。

## 7. 用户单独选择与批准清单

本报告完成后停止，不要求用户此刻逐条答复。下一工单须明确以下内容，批准一项不自动批准其他项：

1. 是否继续C，或选择A/B作下一阶段；仅静态演示还是未来正式服务必须分开。
2. 候选供应商、国内/国际账户及地域；是否已有可用主体/备案域名，哪些条件须向服务商只读核实。
3. 自有域名/子域名还是临时域名；新购、DNS绑定、备案申请、证书配置分别授权。
4. 继续Google外链并接受风险，或批准获取同字体及保真试验；不得默认替代字体。
5. 月预算、超额政策、是否允许绑卡/预充值、日志和可选防护开销、费用/停服负责人；未明确前均不开通。
6. 公开对象/访问控制、演示和本地存储告知、隐私/备案/标识方案；必要的UI文案变化另审。
7. 获准真实目标的三网、HTTPS、缓存、回滚与视觉验收范围；实际部署、远端合并各需单独明确批准。

下一步最小任务可以是**补齐所选候选的账号资格与安全能力证据**，不是自动创建资源。到时如需登录控制台、询价发送资料或修改资源，按该工单权限操作；本批没有替用户执行这些动作。

## 8. 本批核查证据、保护与回退

本批新报告及手册同步是文档研究，不修复产品。固定规范见[03交付规范](03-codex-delivery-standard.md)，操作清单见[安全与运维](../developer/security-and-operations.md)。应用、字体、动画、正式后端保护、会员规则、全部脚本/依赖/CI工作流均应与基线逐字节一致；验收通过的含义是“文档结构检查和差异保护通过”，不是“托管已可上线”。

| 证据 | 本批执行方式与边界 |
| --- | --- |
| 官方资料 | 只读官方网页/官方源文本；上节链接可独立读取。购买页、部分默认域名/安全文档曾无法抓取，未以第三方文章补数字；外部链接今天可读不代表将来不变 |
| 本地免费检查 | 原 `node scripts/check-developer-docs.mjs`、`git diff --check`；另只读比对基线所有非Markdown blob和274个非docs文件，检查变更只能位于docs且为.md。无依赖安装、应用构建或浏览器重跑 |
| 本批GitHub CI | 原Developer handbook必须检出新PR精确head实际运行；原Frontend CI如自动触发则按其实际对象报告。最终运行网址/结论与Commit/tree在新PR交付栏，不能把尚未完成的运行预写成功 |
| 精确复用PR44静态证据 | [静态CI 40341956938](https://github.com/bin0404/marketing-copy-generator/actions/runs/40341956938)，head为本报告基线；包含原配置前端/服务TypeScript、静态构建、10安全反例、37业务/19恢复/7安全、preview13、宿主14、119条HTTP及3条raw请求、C12 113/复制43与两组七页对照。均为历史复用，**本批未重跑** |
| 历史根/文档CI | PR44 [根CI](https://github.com/bin0404/marketing-copy-generator/actions/runs/40341957454)、[文档CI](https://github.com/bin0404/marketing-copy-generator/actions/runs/40341957344)为历史；新文档不能用旧264检查代替本次实际计数 |
| 本地历史保护 | 开工快照覆盖30工作区（Issue43原29＋上一批隔离克隆）、119验收文件、2依赖链接、独立复现目录；26原远端head和21旧Draft PR。交付前重新比较，不reset/stash/clean，不改旧PR/main |

本机实际检查结果：原文档检查器 **275 PASS、0 FAIL**，扫描21文件、185个本地文件链接、20条BACKLOG、18个表名、24个环境配置名；不检查外部URL、锚点或事实语义。`git diff --check`通过。基线321个blob中，**282个非Markdown文件及274个非docs文件**均与当前文件相同（两集合重叠，不能相加）。本批仅9个Markdown路径变化：新增本报告，修改current的01/03，以及developer的README、CHANGELOG、BACKLOG、DECISIONS、development-history和security-and-operations；没有删除文件。

只读复核方法：对基线执行 `git ls-tree -rz --full-tree 10560e04669380b9f34ae0d1508418d42f22444d`，按NUL切分后取mode/type/blob/path；筛选非`.md`或非`docs/`对象，逐项对比当前 `git hash-object -- <path>`。不能按换行解析带引号的中文路径。两组各自保持Git遍历顺序，以对象键名排序的紧凑UTF-8 JSON数组（字段为path/mode/blob，ensure_ascii=false）计算SHA-256：非Markdown清单 `395f90c4410f0fcf7449b1ff96c3b76318c9244e7b9e00efed9ce52dd73e0149`；非docs清单 `9604413fb3f23d854aabded3bb02fc8e42dc17bb54b5e74fef87c2080ddbb995`。最终PR diff须继续仅有上述9条Markdown路径。此比对覆盖全部产品、测试、CI和旧JSON。

本批Git作者及提交者为李斌；没有配置邮箱，本次按用户规则仅使用 `bin@localhost`，不猜测真实邮箱或改第三方历史。Markdown全部纳入新分支本地Git并随获准Draft PR推送；不上传私人快照或凭据。

GitHub可独立取得：本批差异、保护对象的Git blob、版本化研究/决策/台账、官方链接、新文档CI及保留期内的旧CI产物。GitHub不能独立扫描Mac历史目录；该保护声明仍是本机证据，需要时才按固定规范导出小型脱敏包。账号资格/未读购买页、线上规则、实际字体二进制和大陆三网均是**尚未获取的证据**，不是藏在ZIP里的通过结果。CI产物7天保留，过期须如实标记或另批免费复核。

回退仅需在获准分支新增revert本批文档提交，无产品/数据库/远端站点状态要恢复；不强推、不回写旧分支。完成一个堆叠Draft PR及真实CI后停止，等待ChatGPT独立审核。仍未正式发布。
