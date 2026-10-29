# 云笔工坊AI｜开发阶段与版本轨迹

作者：李斌

G-B3：基于 PR #65 `4072582c2b46ab37d14511bddd763a5811e0e3a8` 开发单版本 TXT/图片导出，尚待复核；B07 延期、ZIP 留至 G-B4。

核查日期2026-10-26。以下日期为GitHub PR的 **created_at转北京时间**，不是代码最终提交日、用户批准日或发布日期。SHA为本轮读取的各PR最新head，已核对本地Git对象；某PR后来补修会使最终SHA晚于创建日。Issue39建档时18个历史PR均open/Draft/unmerged；Issue43复核20个既有PR仍保持该状态，Release和tag查询为空（2026-10-26）。

用户已经确认PR38通过ChatGPT对源码和CI的独立审核；其Review覆盖范围见 [PR38审计](../current/05-local-recovery-audit.md)。更早各批批准依据当前Issue39和现行索引，不替未来审阅者宣称重新审过所有私人ZIP。**审核通过、CI通过、合并、正式发布是四个不同状态。**

## 旧D与排除主链的历史提案

main为 `edbaf78ae1281435ac91c5216801f64967222bc5`，根目录仍为旧D。本批不更改。Make原始代码的首批修复来源 `27a74b0e3013344e9a7edd1386de8494668808bc` 由PR6安全快照导入；源Make历史本地归档，不把不兼容历史合入GitHub。

| 历史PR | 精确head | 意义与当前处理 |
| --- | --- | --- |
| [#1](https://github.com/bin0404/marketing-copy-generator/pull/1) | `acc46d08685d8dfb282958b3dd45138a0e1f3f9f` | 旧D共享token/DeepSeek/CloudBase研究，非05F后端；不纳入主链，不动旧PR |
| [#5](https://github.com/bin0404/marketing-copy-generator/pull/5) | `c8489f8323969b7d07f9eed5ba594b78cebcc375` | M模块/P页面/自由稿来源；早期约束设计已被覆盖；原文保留 |
| [#8](https://github.com/bin0404/marketing-copy-generator/pull/8) | `00285b3b96780f2678352af875df0df8b25e21dc` | 顶部最新价格批准有效，下部旧价格与待定说法过时；整包不并入 |

## 依赖链的开发里程碑

以下顺序是历史依赖关系，不是本批远端合并指令。前12层预合并证据保留在 [Issue33审计](../current/02-stack-premerge-audit.md)；本轮不重新做模拟合并，不把旧12层报告误称覆盖后来15层。

| PR | 关联Issue／授权 | PR创建时间（北京） | 精确head SHA | 阶段变化 | 当前合并／发布状态 |
| --- | --- | --- | --- | --- | --- |
| [#6](https://github.com/bin0404/marketing-copy-generator/pull/6) | 用户迁移／CI授权；未核实独立Issue | 2026-10-24 21:28 | `d02ecadfd3b0ef6e523c24fdcd13a14d95dd3a40` | 前缀安全导入05F，保留D及Make独立历史 | Draft/open；未合并、未发布 |
| [#7](https://github.com/bin0404/marketing-copy-generator/pull/7) | 用户迁移／CI授权；未核实独立Issue | 2026-10-24 21:47 | `3d7196ceff677cb360bf8cd920e99154ede77cf5` | 独立05F类型/构建/业务CI | Draft/open；未合并、未发布 |
| [#10](https://github.com/bin0404/marketing-copy-generator/pull/10) | [#9](https://github.com/bin0404/marketing-copy-generator/issues/9) | 2026-10-25 01:00 | `15719b095c41935abe93141a822bb121ad5b2a03` | T1–T3权益、持久化、APIMart及免费Mock | Draft/open；未合并、未发布 |
| [#13](https://github.com/bin0404/marketing-copy-generator/pull/13) | [#12](https://github.com/bin0404/marketing-copy-generator/issues/12) | 2026-10-25 07:26 | `076cc36c4eb897fc94eaa6709781bfa6eb5636d8` | 完整平级输入、0–9逻辑、四档权益数据 | Draft/open；未合并、未发布 |
| [#15](https://github.com/bin0404/marketing-copy-generator/pull/15) | [#14](https://github.com/bin0404/marketing-copy-generator/issues/14) | 2026-10-25 11:36 | `fe3fb47fb801e80bfb239ae72eee66ae9b65042a` | V15阶段A最小兼容导入 | Draft/open；未合并、未发布 |
| [#17](https://github.com/bin0404/marketing-copy-generator/pull/17) | [#16](https://github.com/bin0404/marketing-copy-generator/issues/16) | 2026-10-25 14:14 | `52319e160efee1f83e1dd7960e47d62ea52d9e96` | V15阶段B接线、平台结果与正文复制、旧输入修复 | Draft/open；未合并、未发布 |
| [#21](https://github.com/bin0404/marketing-copy-generator/pull/21) | [#20](https://github.com/bin0404/marketing-copy-generator/issues/20) | 2026-10-26 03:10 | `d08b71295b0d4b6b8d82a2ca11c2762ea7842c4c` | C01可信代理/匿名防刷；C02只保留验证准备 | Draft/open；未合并、未发布 |
| [#24](https://github.com/bin0404/marketing-copy-generator/pull/24) | [#23](https://github.com/bin0404/marketing-copy-generator/issues/23) | 2026-10-26 10:03 | `fd5911f67b7411facc2889e93c6e170bbdc2f6d6` | 三按钮本地身份展示，正式权限隔离 | Draft/open；未合并、未发布 |
| [#26](https://github.com/bin0404/marketing-copy-generator/pull/26) | [#25](https://github.com/bin0404/marketing-copy-generator/issues/25) | 2026-10-26 11:09 | `e95a86e66ce859abfc53648fccc7953d6984804f` | 独立登录/Plans确认与真实可操作免费高级Mock | Draft/open；未合并、未发布 |
| [#28](https://github.com/bin0404/marketing-copy-generator/pull/28) | [#27](https://github.com/bin0404/marketing-copy-generator/issues/27) | 2026-10-26 12:19 | `1ba454d49de7a8d002d362fa2d5cf8f8dddb134d` | C03费用/C05解码/C06容量 | Draft/open；未合并、未发布 |
| [#30](https://github.com/bin0404/marketing-copy-generator/pull/30) | [#29](https://github.com/bin0404/marketing-copy-generator/issues/29) | 2026-10-26 12:57 | `606bf8e7abc116162c195aed6023115a5f944b6c` | C07一致备份恢复；C04未来契约 | Draft/open；未合并、未发布 |
| [#32](https://github.com/bin0404/marketing-copy-generator/pull/32) | [#31](https://github.com/bin0404/marketing-copy-generator/issues/31) | 2026-10-26 13:37 | `3709a98790138f6225e97509f34b3ba143461d8b` | C11依赖安全/C12免费浏览器CI | Draft/open；未合并、未发布 |
| [#34](https://github.com/bin0404/marketing-copy-generator/pull/34) | [#33](https://github.com/bin0404/marketing-copy-generator/issues/33) | 2026-10-26 16:57 | `13b923f56f671561e8a0181242303b70291cef84` | 现行方案、历史PR与12层预合并审计 | Draft/open；未合并、未发布 |
| [#36](https://github.com/bin0404/marketing-copy-generator/pull/36) | [#35](https://github.com/bin0404/marketing-copy-generator/issues/35) | 2026-10-26 17:40 | `1e17201d1cde9f10858616a381669479af0ce71c` | 固定交付规范、静态/Mock隔离审计 | Draft/open；未合并、未发布 |
| [#38](https://github.com/bin0404/marketing-copy-generator/pull/38) | [#37](https://github.com/bin0404/marketing-copy-generator/issues/37) | 2026-10-26 18:41 | `dd8b2131855cf24df95bdae286c5b7f5662c36ac` | U07/U11修复、U26政策核验；37通过0暂缓 | Draft/open；未合并、未发布 |

Issue18为预合并风险审计、Issue19为风险台账、Issue22为正式认证延期决定；它们影响后续施工边界，不虚构每个Issue都有独立实现PR。当前主链顺序为 #6→#7→#10→#13→#15→#17→#21→#24→#26→#28→#30→#32→#34→#36→#38，之后叠加本批文档PR。

## 本批Issue39

以PR38上述精确head为基线，新建 `docs/05f-developer-handbook`，base为 `fix/05f-local-state-recovery`；仅文档、索引和轻量检查，不修改应用源码。最终本批SHA/tree及PR号由PR和Actions运行元数据提供（文档不嵌入自身提交SHA造成循环）。下一轮在本表追加冻结的本批SHA。建档时审核待进行；后已通过[PR40 Review](https://github.com/bin0404/marketing-copy-generator/pull/40#pullrequestreview-5651790817)，仍未合并、未发布。

## 后续静态准入检查（Issue #41，未发布）

上一阶段[PR #40](https://github.com/bin0404/marketing-copy-generator/pull/40)精确提交 `88e29b86fa3f1659da78243843c496b53e0886a1`、tree `f2f5dee70d50516ff27240a9d55337b1a0899610`，创建于2026-10-26 19:43（北京时间），已获[文档范围独立审核](https://github.com/bin0404/marketing-copy-generator/pull/40#pullrequestreview-5651790817)，仍Draft、未合并、未发布。上文“本批Issue39”是建档时点记录。

本轮[Issue #41](https://github.com/bin0404/marketing-copy-generator/issues/41)在2026-10-26以PR40为基线，新分支 `audit/05f-static-readiness`，base为 `docs/05f-developer-handbook`。仅新增静态测试/CI与文档；新Draft PR的最终SHA/tree以该PR及Actions元数据为准，不在文件内自引用。未改应用源码，没有正式版本号、Release、部署或远端合并；[本轮报告](../current/06-static-demo-release-readiness.md)记录实际检查和不足。

## 维护真实发布状态

后续记录（Issue #43）：[PR #42](https://github.com/bin0404/marketing-copy-generator/pull/42)创建于2026-10-26 21:18（北京时间），精确提交 `e7269303f522f5f96510f12647ee0b423be48852`、tree `4fbab3a01f52c8a2d71017005de9e8efaa70590b`，已通过[静态本地范围独立审核](https://github.com/bin0404/marketing-copy-generator/pull/42#pullrequestreview-5653271339)。其CI原始证据被该Review检查，本机私有历史目录未由其独立审查；仍Draft、未合并、未发布。

Issue43新隔离分支 `audit/05f-static-host-policy`，base为 `audit/05f-static-readiness`，仅测试宿主／脚本／CI／文档，不改产品及字体。新增路径拒绝、CSP/缓存验证，修正凭据字段及旧审核状态。本轮待ChatGPT独立审核，最终PR/Commit/tree以该PR和CI元数据为准；[报告](../current/07-static-host-policy-readiness.md)。原15层主链之后顺次叠加PR40、PR42和本轮Draft，不是授权合并操作。

每轮用GitHub核对PR head/base/merged_at、Release与tag；保留核查日期。draft变ready或Review批准不等于merge；merge也不等于部署发布。正式Release必须有实际tag→Commit/tree映射、发行说明、部署验收与回滚点，用户未批准前只记Unreleased。不要把开发分支package版本当发布证据。

## 发布决策研究（Issue #45，未发布）

上一阶段[PR #44](https://github.com/bin0404/marketing-copy-generator/pull/44)创建于2026-10-26 22:41（北京时间），精确Commit `10560e04669380b9f34ae0d1508418d42f22444d`、tree `ecbc9f2d737f71a05322fe003a3b83ca95a10a01`，已通过[ChatGPT本地托管范围审核](https://github.com/bin0404/marketing-copy-generator/pull/44#pullrequestreview-5654286449)。上文Issue43“待审核”为当时记录，当前已通过；仍Draft/open、未合并、未发布。其Review不代替Mac私人目录、线上字体、正式服务或大陆三网验证。

Issue45在全新隔离克隆建立 `docs/05f-publishing-options`，base为PR44分支 `audit/05f-static-host-policy`。只新增[08决策报告](../current/08-static-demo-publishing-options.md)并同步现行索引、手册入口、运维清单、CHANGELOG、BACKLOG B12/B16和D16，所有产品/测试/CI/依赖不变。最终本批PR/Commit/tree与实际文档CI运行见新Draft PR元数据，不在文件中循环自引用。本轮尚待独立审核，不记录正式版本号。

2026-10-26开工核对21个旧PR仍Draft/open/unmerged、26个原远端head和main保持快照，Release/tag为空。历史30工作区及119验收文件/2链接保留。依赖顺序在上文15层之后为PR40→42→44→本批；这里只记录祖先关系，不授权合并或重新进行模拟合并。

## 2026-10-27：Issue #54 ChatGPT Sites

基于 PR #46 Commit `a16d11f91d9073228ec2f10298a560383c4771f3` / tree `336ee76fee69eb1d6125c265e856be823b3b513f`，在独立克隆复用5个原静态文件。Sites来源提交 `4083b1e32c21399ee16de4f6686a91113ef964ee` 为其独立产物仓库提交，不是重写 GitHub 原历史。第1版真实部署成功，公开验收发现安全头缺口后恢复私有。GitHub报告分支 `deploy/05f-chatgpt-sites` 仅改文档/证据，最终SHA见本轮Draft PR；不合并或改动旧PR。详见[Issue #54 Sites 实操与公开准入核查](../current/13-chatgpt-sites-deployment-audit.md)。

## Issue #56：原生安全头与套餐核查（2026-10-27）

基于 PR #55 `533ff957dbcbfde969df6956204286fe1277bf79` / tree `6942a8fab34e2783e2b940c59e2ccf2dd2651a06`，其[审核](https://github.com/bin0404/marketing-copy-generator/pull/55#pullrequestreview-5661304600)通过部署/演示证据但保留公开 NO-GO。新分支 `audit/05f-sites-native-headers` 只增加报告和脱敏核查证据；最终 SHA/tree 以新 Draft PR 与交付记录为准，不在提交内容自引用。[Issue #56 原生安全头与套餐权益核查](../current/14-sites-native-security-and-cost.md)。Sites 仍版本1、custom revision3，未合并、未部署新版本、未重新公开，等待本批独立审核。

## 2026-10-27：Issue #58（未公开）

PR57精确提交 `4b33efcbb00b66b3f2bcfe3b44886aea2f8c6f2d`、tree `0ab9c3f034ebe0f9dcdb273c3b3033f1bd9d158c` 已通过 [独立审核](https://github.com/bin0404/marketing-copy-generator/pull/57#pullrequestreview-5661449282)。本批新隔离分支 `audit/05f-sites-mock-risk` 堆叠其 `audit/05f-sites-native-headers`，仅测试/CI/报告及证据变更，产品五文件与部署历史一致；[Issue #58 纯静态 Mock 安全专项](../current/15-sites-public-demo-risk-assessment.md)待本批独立审核。最终SHA/tree和实际CI以本批Draft PR元数据为准。无合并/发布；本轮Sites查询NOT_FOUND，最后确认的owner-only状态来自前批，不能写成本轮已实时确认。

## 2026-10-27 Issue #60 原 Sites 接管核查

基于 PR59 `c0d3c316aa3fc8b1ab6188e45b8e89d2ebdf463b` / tree `01af4753fd23a9c90cfd2f29e504afc2d61032dc`；PR59 独立审核 5662177374 已通过限定范围。新分支 `audit/05f-sites-account-handoff` 仅文档/证据；精确本轮head/tree由新Draft PR与CI记录。原项目/URL已核实存在，用户手动公开；新连接器仍NOT_FOUND，未接管或部署，无产品发布变化。见[报告](../current/16-sites-account-handoff.md)。

## 2026-10-27 Issue #62 真实匿名公网验收

基于已审PR61 `443b63a2df279323b75ead265e6745ce49ee0b40` / tree `97c8c8eb35bc89bfa6417ccdb0333b01943bb5b6`，新分支 `audit/05f-public-anonymous-acceptance`。本地匿名Chromium15项通过、4安全头FAIL、3 DEFERRED，内容四资源一致/HTML平台插入，不取得Sites后台版本。新报告SHA/tree由Draft PR及CI冻结；无发布/权限/产品更改，详见[报告](../current/17-sites-anonymous-public-acceptance.md)。

## 2026-10-27 Issue #64｜下一阶段求职展示文档包（无产品／站点发布）

在[PR #63](https://github.com/bin0404/marketing-copy-generator/pull/63) head `b72193b727eb063b3a45d935c90e1624d6ff27f9`基础上建立新隔离Docs-only分支，不更改05F产品、旧D/main、历史Draft或Sites。新增[18 求职演示与用户说明](../current/18-interview-demo-and-user-guide.md)，对应[Issue64](https://github.com/bin0404/marketing-copy-generator/issues/64)；PR最终SHA/tree和CI以GitHub实际交付记录为准。此处只是文档里程碑，不冒充B18完整产品内教程或正式Release。四HTTP头缺口、仅Mock、原Codex账户编辑受阻保留。

## G-C3V｜交付顺序和整合风险（文档 Draft）

依据 PR #73 的独立复审，记录 Codex/ChatGPT 先报告和结论、按需回传文件置末的规则；汇总 PR #70–#73、Issue #69 和历史视觉 UNKNOWN。见 [风险审计](../current/27-gc3v-delivery-risk-audit.md)。本阶段不合并或部署，具体提交 SHA 以 Git 历史为准。
