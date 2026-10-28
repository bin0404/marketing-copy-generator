# 云笔工坊AI｜架构与产品决策记录

作者：李斌

核查日期2026-10-26；下表“阶段日期”是相关 PR 创建／工单阶段，不冒充用户最初口头决定的精确时刻。决定的授权来自关联 Issue／用户最新指令，源码只证明实现。旧文档原样保留，替代关系在这里记录。

| ID／阶段日期 | 背景与被替代方案 | 当前选择／理由及影响 | 状态与来源 |
| --- | --- | --- | --- |
| D01／2026-10-24 | Make与旧D不同Git历史；直接替换main或强合并会破坏旧成果 | 前缀导入prototypes/05f，保留D和旧PR；逐层Draft PR审计 | 有效，[PR6](https://github.com/bin0404/marketing-copy-generator/pull/6) |
| D02／2026-10-22–25 | 旧D固定三栏、约束稿九候选、全套五页重做不符合后续选择 | 05/08/06融合及V15已经确认，技术修改不得重做；未来新设计自由稿、浅亮背景、主页面完整动效、副页无配色布局，用户选模型 | 有效；[现行决定与PR5覆盖关系](../current/01-current-plan.md)、PR15/17 |
| D03／2026-10-24 | PR8下部旧价格/三身份、“价格待定”与后来批准冲突 | 四档、39/329和99/899、北京时间guest日/free及paid月、brands容量；年付仅价格显示 | 有效，[PR8](https://github.com/bin0404/marketing-copy-generator/pull/8)顶部批准、[policy.ts](../../prototypes/05f/server/policy.ts)；旧¥588/¥68不再适用 |
| D04／2026-10-24–25 | 自然语言被模板或结构字段覆盖会丢失需求 | prompt全文与全部字段平级；同名冲突拒绝；0–9图，0不调用供应商；标题/正文按平台投影 | 有效，Issue9/12、PR10/13/17；[输入契约](../../prototypes/05f/src/shared/creationInput05f.ts) |
| D05／2026-10-25–26 | 正式认证/收费未完成，但需要完整演示 | 延期认证支付；复用本地身份，服务权限独立；PR24直接切换被PR26的独立登录/Plans确认流程替代 | 有效，[Issue22](https://github.com/bin0404/marketing-copy-generator/issues/22)、[Issue25](https://github.com/bin0404/marketing-copy-generator/issues/25)；不删除保留的后端和未来方案 |
| D06／2026-10-24–26 | 旧腾讯混元/CogView或共享ADMIN token架构不符合05F多用户需求 | 文字DeepSeek、图片APIMart的方向；owner/session/CSRF/额度服务；保留适配器，当前只Mock、收费启动拒绝 | 有效，PR10/21/28/36；旧PR1隔离保留，不作为新权限层 |
| D07／2026-10-26 | 供应商结果失败或未知仍可能收费，按成功用户份数推成本不安全 | 费用先预留、实际账单对账、unknown保持、日月累计预算、超额停机；用户额度独立 | 有效，Issue27/PR28；[engine.ts](../../prototypes/05f/server/engine.ts) |
| D08／2026-10-26 | 单拷SQLite或资产时序不同会丢WAL/引用 | 受控离线一致快照、可信manifest pin、恢复到新目录、18表及unknown核对；不覆盖当前库 | 有效，Issue29/PR30；生产异地加密未完成 |
| D09／2026-10-26 | 只在Mac跑浏览器不能由远端独立审查 | 固定Node/pnpm/Playwright，免费GitHub E2E，白名单脱敏产物 | 有效，Issue31/PR32；静态像素不证明所有动画 |
| D10／2026-10-26 | 每轮要求上传完整ZIP增加交接负担且暴露私密证据 | 默认GitHub代码＋版本化报告＋CI；本地独有关键证据才按需小包 | 有效，Issue35/PR36；[固定交付规范](../current/03-codex-delivery-standard.md) |
| D11／2026-10-26 | P02/P03只留摘要导致刷新丢全数据；旧U26断言违背免费月额度 | 完整原型快照、Web Locks与事务式发布；修正测试而非会员政策 | 有效，Issue37/PR38；服务states不改、不升级为跨设备云草稿 |
| D12／2026-10-26 | 历史资料混有过时设计/价格；审核通过易被误写成发布 | 独立手册、Unreleased、开发历史、台账和每PR更新清单；Release/tag独立核实 | Issue39已通过[PR40审核](https://github.com/bin0404/marketing-copy-generator/pull/40#pullrequestreview-5651790817)，仍未合并／发布；不授予后续功能施工 |
| D13／持续待决定 | 历史快手名单与当前淘宝配置不一致；通用测试含视频号 | 保留当前实现但不宣布名单已决；快手/淘宝询用户，视频号当前不恢复；B站/知乎已获输出复制验收 | [现行平台分歧表](../current/01-current-plan.md)；不能由测试用例取代产品批准 |

## D14／2026-10-26：静态候选与正式服务隔离

Issue #41只检查构建物和回环预览，不对外发布。基于PR40的原型静态构建不启动服务数据库/认证/支付；新增门禁清除构建环境并阻断浏览器外网，不能用SPA回退的200 HTML冒充API成功。Google Fonts仍是已确认视觉的外部依赖；只登记风险，保留原字体和CSS。后续可申请同字体授权自托管并做保真验收，或交Figma确认其他方案；本批均不实施。该决定细化D02/D10/D12，不替代已批准产品规则，已通过[PR42本地范围审核](https://github.com/bin0404/marketing-copy-generator/pull/42#pullrequestreview-5653271339)，仍未合并／发布。证据见[静态准入报告](../current/06-static-demo-release-readiness.md)。

## D15／2026-10-26：localhost托管规则与生产上线分开验收

[Issue #43](https://github.com/bin0404/marketing-copy-generator/issues/43)授权独立静态宿主fixture，不把Vite preview的API 200 HTML作为目标托管行为。宿主只提供审核过的五文件，所有非公开路径拒绝；hash路由通过根HTML在客户端解析。CSP禁止脚本内联与连接，保留实际React所需样式属性和既有Google Fonts域。拒绝凭据环境名／危险构建开关后才生成隔离证据；不把固定布尔值当检测。该方案仅本机模拟，生产宿主选型／HTTPS／字体／大陆可达需另批；不覆盖D02/D05/D06。备选的真实部署或修改产品API不在授权内。状态：已通过[PR44独立审核](https://github.com/bin0404/marketing-copy-generator/pull/44#pullrequestreview-5654286449)，[报告](../current/07-static-host-policy-readiness.md)保留当时测试事实；仍未合并、未发布。

## D16／2026-10-26：免费静态发布先形成证据，不自动开通

[Issue #45](https://github.com/bin0404/marketing-copy-generator/issues/45)只授权研究与Markdown决策包。比较大陆托管保留外链、获批同字体国内资源、继续本地三条路径；[08报告](../current/08-static-demo-publishing-options.md)记录官方费用/资格证据与缺口。当前维持本地演示，后续候选需单独确认主体/域名/备案、预算与硬停止边界、目标宿主规则、字体许可/保真和大陆三网。没有把“免费套餐”“配置可回滚”或本地PASS替代实际上线条件；不沿用旧D/PR1的托管研究为05F开通服务。字体方案、资源采购、公开部署、合并均未获授权；状态为研究完成待独立审核，选择权留给用户。D02/D05/D06和正式认证支付延期决定不变。

变更决策应追加编号、背景、备选、选择、影响、状态与精确来源。若替代已有条目，在旧条目标记“被Dxx替代”，保留历史理由和当时证据；不能用新手册反向宣称旧方案从未存在。许可、费用和大陆可达性尚无最终决定或真实验证，不在这里补写“默认通过”。

## Issue #54：既有静态产物部署到 Sites，安全差异触发收回公开

用户不再使用Netlify/Render，批准在现有计划内使用Sites。原05F/V15源码和视觉不转换、不简化；保存产物Commit并逐文件映射GitHub精确基线。先保存版本、局部私有验收，再部署并测试公开访问。实际响应缺少CSP等既有安全隔离要求，公开测试通过功能仍不能通过准入，因此收回到仅所有者可见。后续最小托管配置必须另审，不引入正式后端或购买资源。见[Issue #54 Sites 实操与公开准入核查](../current/13-chatgpt-sites-deployment-audit.md)。

## ADR：Issue #56 保持私有，不用替代手段宣称 H01 关闭

[Issue #56 原生安全头与套餐权益核查](../current/14-sites-native-security-and-cost.md)。未发现支持契约不等于证明所有 Sites 模式均不支持；以 UNKNOWN 保留能力缺口。meta CSP 不能补齐 frame-ancestors、XFO、nosniff/HSTS，且平台挑战脚本和 XHR 与旧 connect-src none 不兼容风险未解。因此不改业务/视觉，不部署 Worker，不绕过挑战，不重开公开。当前 Pro 包含权益与专属额度不可观测分别记录；不要求购买来核实。

## ADR：Issue #58 将合成演示风险与正式 SaaS 准入分开

用户选择方案B。[Issue #58 纯静态 Mock 安全专项](../current/15-sites-public-demo-risk-assessment.md)依据具体攻击语料和真实浏览器结果判断，不能把缺少CSP直接写为已存在XSS，亦不能将未复现漏洞写为全部安全。局部meta只限制base/object/form/referrer；内联脚本反例仍执行，未提供原生头、出网或点击劫持保障。真实Sites挑战未验，因此不应用POC、不重新公开。无HIGH复现时建议仅合成求职展示候选，仍须ChatGPT审核及用户单独接受风险/公开授权。保留原产品与全部历史决定。

## Issue #60：原站优先，公开与编辑分开核实

依据[接管报告](../current/16-sites-account-handoff.md)：不将 NOT_FOUND 当删除，不将 GitHub 可读或网址公开当 Sites 编辑权限。原站个人账户与新连接器身份不同，当前接管 BLOCKED；不为此购买工作空间、迁移或重建。用户手动公开事实单独记录，H01不关闭；新站仅后备方案待批。

## Issue #62：匿名实测与正式上线分层

[本轮决定](../current/17-sites-anonymous-public-acceptance.md)：以空Cookie/存储上下文验证原公开URL，不用owner会话替代；以实际响应体比较来源，HTML平台注入单独记录；功能15项通过与H01四项失败同时成立。保持原站/受众/视觉/历史PR，不为验收接管或重建。

## Issue #64：下一阶段先服务面试展示与用户说明，暂不动站点

用户明确决定暂时不亲自操作网站/账号并要求继续下一步。鉴于已有[Issue62匿名公网验收](../current/17-sites-anonymous-public-acceptance.md)，优先制作[求职演示与使用说明](../current/18-interview-demo-and-user-guide.md)：90秒、5分钟、有证据的功能真实性矩阵和合成数据保护提醒，**仅Docs**。原Sites已有链接/公开受众不作额外设置，不要求新Codex取得旧Site编辑权，不声称H01被修复，也不启动真实DeepSeek/APIMart、支付、云账户与新收费资源。后续真实产品/用户帮助UI与B07/B08需单独授权，保持已确认05F视觉。
