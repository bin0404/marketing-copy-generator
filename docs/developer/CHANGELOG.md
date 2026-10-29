# 云笔工坊AI｜版本变更记录

作者：李斌

本文件面向功能和运维变化；提交级轨迹见 [开发历史](development-history.md)。采用 Unreleased 分组。当前未核实到任何正式 Release/tag（2026-10-26查询均为空），技术主链仍为开放 Draft PR；不虚构 v1.0/v2.0发布日期。仓库package版本和Figma V15是各自元数据，不是正式发布。

## Unreleased

- G-B3（开发中，未合并/未部署）：P04 TXT及图片导出可靠性，加入版本化安全文件名、图片真实格式及解码检查；ZIP仍为原型演示。

### Added

- Issue #64：新增[90秒/5分钟云笔工坊AI求职演示与用户使用说明](../current/18-interview-demo-and-user-guide.md)、功能真实性矩阵与10个面试问答。仅Docs-only资料，未改Sites、05F产品或API/支付，不构成正式Release或B18完整教学视频。

- Issue #60：新增[原 Sites 接管核查](../current/16-sites-account-handoff.md)。原站存在；新连接器无可用编辑权限；用户手动公开已记录，H01保留，无产品或Sites写入，后备重建待批。

- Issue #58：新增纯静态Mock输入/存储/导出/权限安全测试、七页像素对比和仅localhost的部分meta POC，未复现HIGH；产品与Sites发布不变，H01未关闭，当前Sites权限无法重新确认。见[专项报告](../current/15-sites-public-demo-risk-assessment.md)。

- Issue #56：补充 Sites 原生安全头、平台挑战兼容性、当前 Pro 托管权益核查及脱敏设置证据。当前仍仅所有者可见，H01 未关闭；产品、视觉、部署和访问权限未变。见[核查报告](../current/14-sites-native-security-and-cost.md)。

- Issue #54：保存并实际部署现有05F/V15到Sites；公开安全头核查未通过，已恢复私有。13项本地、9项公网功能检查和七页本地视觉对比通过，未修改产品或视觉。见[Issue #54 Sites 实操与公开准入核查](../current/13-chatgpt-sites-deployment-audit.md)。

- Issue #45：新增静态托管/字体发布决策包、成本模型和运营批准清单，只读官方资料；没有产品、字体、脚本、CI或部署变化。见[08发布决策](../current/08-static-demo-publishing-options.md)。Issue43/PR44已通过独立审核，仍Draft、未合并、未发布。

- Issue #43：新增仅绑定localhost的静态宿主规则模拟、真实HTTP/CSP/缓存测试及七页同构建视觉对照；只作本地演练，不是生产服务器或部署。详见[托管规则报告](../current/07-static-host-policy-readiness.md)。

- Issue #41：新增静态演示构建泄漏检查、13项纯静态浏览器验收、8项检查器反例及独立免费CI；记录Google Fonts受阻风险。未修改产品或实际发布，详见[静态准入报告](../current/06-static-demo-release-readiness.md)。
- 05F独立源码前缀与CI，保留旧D；V15 Studio/Plans及输入、0–9图、会员数据；开发阶段PR6/7/13/15/17。
- 独立登录页确认、Plans选档确认模拟开通、P05免费高级Mock和登出撤演示权限；PR24/26。没有启用真实登录支付。
- C07离线一致备份与合成恢复测试、免费浏览器CI、现行文档索引及固定GitHub交付规范；PR30/32/34/36。
- Issue39开发者手册、独立历史／台账／决策、PR同步清单和轻量文档检查，已通过[PR40独立审核](https://github.com/bin0404/marketing-copy-generator/pull/40#pullrequestreview-5651790817)；仍Unreleased、未合并，不是新功能上线。

### Changed

- 运行时固定Node24.22.0、pnpm10.34.7，Vite8.1.6、Playwright1.64.1；PR32，包含安全修复背景。
- 演示从直接切换身份改为明确导航和确认，真实服务权限保持隔离；PR26。
- 交付默认GitHub冻结文档和CI，非每轮要求上传完整ZIP；PR36。

### Fixed

- Issue #43：凭据隔离清单改用实际白名单断言导出的 `credentialsForwarded:false` 与 `credentialIsolationChecked:true`；旧Issue41 JSON保留为历史证据，新增污染环境子进程测试。修正手册过时审核状态。

- Mac大小写／扩展名导入歧义、完整平级创作契约、平台正文与标题复制；早期05F修复、PR15/17。
- APIMart无参考图拆批、0/1/9及幂等和用量；PR10后续补修。
- PR38关闭U07销售刷新丢失、U11品牌/P01引用不一致；U26按正确北京时间guest日/free月规则验证，原业务37项全部通过、0暂缓。

### Security

- C01可信代理和匿名持久防刷；PR21。
- C03费用预留/实际用量/unknown对账/多层预算；C05完整图像解码、C06统一容量；PR28。
- C07数据库/WAL/资产/账本/额度/任务一致性；PR30。
- C11依赖修复、C12免费CI，以及PR36静态／服务演示与付费启动隔离；生产认证、支付、真实成本及上线仍未验收。

## 正式发布

尚无。只有获准合并、发布并核实tag、Release、部署对象后，才从Unreleased移出对应条目，记录真实版本、日期、Commit/tree和发布证据；不得一次把全部Draft历史标为上线。后续若只做文档修订，在Unreleased准确记文档范围，不伪造用户功能变化。

## 2026-10-27 Issue #62 验收记录（非新部署）

新增[匿名公网验收](../current/17-sites-anonymous-public-acceptance.md)及脱敏脚本、截图、HTTP/资源哈希证据；15项通过，H01四项失败。用户此前手动公开后首次本轮完整匿名交互核查；没有新增产品功能或部署，仍Unreleased技术主链。

- G-B3R（未部署）：独立锁定新候选静态产物；旧静态基线和原检查保留在隔离工作树，修正 ZIP 演示提示，不实现 ZIP。

- G-B4（待复审，未部署）：P04 单个保存版本真实 STORE ZIP，保留 TXT/图片字节并提供清单；新增独立候选静态策略与安全测试。

- G-B4R（待复审）：修复重复图片 ID 的列表 key，保留视觉差异记录并补充近上限资源及取消实验。

- G-C3V（文档 Draft，未合并/未部署）：规定报告先于按需回传文件，整理 #70–#73 堆叠关系、现有 CI 证据和未解决风险；不改变产品功能。
