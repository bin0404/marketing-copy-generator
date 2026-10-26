# 云笔工坊AI｜十二层预合并与演示发布准入复核报告

作者：李斌

日期：2026-10-26（北京时间）

授权：[Issue #33](https://github.com/bin0404/marketing-copy-generator/issues/33)

产品事实及历史文档覆盖规则：[现行制作方案](01-current-plan.md)

## 1. 审计结论

**十二层本地模拟合并全部无冲突，最终Git源码树与已审核PR #32完全一致；可以提交本次文档供审核，正式上线仍为NO-GO。** 本结论不是远端合并或部署批准，也没有把已有Mock测试改写为正式用户或收费供应商验收。

本次基线为 `3709a98790138f6225e97509f34b3ba143461d8b`，tree `11cddf08f43b39fdd23b1915a7436db5a48a496f`。独立克隆中的文档分支为 `docs/05f-current-plan-premerge-audit`，Draft PR的base为 `fix/05f-dependency-browser-ci`。只新增本目录两个Markdown，不修改产品代码、锁文件、工作流或既有文档。

当前main为 `edbaf78ae1281435ac91c5216801f64967222bc5`。其根项目仍是旧D款；05F技术链在各独立分支，不能把“根构建成功”解释成05F已经发布。

## 2. 本地保护及审计方法

开工只读比对历史可信快照；23个历史工作区（上一批22个加PR32工作区）、119个未跟踪验收文件及2个依赖软链接单独保留。未执行reset、stash、clean，未向原工作区安装依赖或覆盖文件。私有路径快照留在本机，审核包采用W01等工作区别名和逐文件哈希。

新克隆基线的264个已跟踪文件记录路径、模式、Git blob、SHA-256和字节数，后续逐项验证字节未变。视觉保护清单是该清单中根/05F的src、public及HTML文件子集；不重新截图，不把文件一致性当作新的像素或动画测试。本次只新增2份文档，因此最终预计266个已跟踪文件，具体最终提交与树见交付清单。

远端开工20条heads记录在案，交付时核对原20条SHA均不变，只允许新增本文档分支。旧PR #1/#5/#8及十二层技术PR不改标题、base、状态或提交；不关闭旧PR。新文档PR触发的正常免费CI与历史结果分开记录。

模拟使用独立临时工作树与仅本地分支 `audit/05f-stack-issue33-local-only`，从远端main开始，依序执行 `git merge --no-ff --no-edit <精确SHA>`。记录每一步前一提交、两个父提交、变更清单、合并tree、与输入PR tree的等价性和冲突。模拟分支不推送；原始日志及仅含本地合并提交的小型Git bundle在审核包。

## 3. 十二层合并及回滚记录

完整顺序 **#6 → #7 → #10 → #13 → #15 → #17 → #21 → #24 → #26 → #28 → #30 → #32**。每行“回滚点”均为进入该层前的本地提交。表中tree为合并后源码树；所有层都与对应输入PR tree完全一致。

| 层 | 输入PR SHA | 本地merge SHA | 合并tree | 回滚点 | 冲突数／与输入tree |
| --- | --- | --- | --- | --- | --- |
| #6 | `d02ecadfd3b0ef6e523c24fdcd13a14d95dd3a40` | `941002372380344507e503407916ec9a6edf9900` | `e0d2204a8ddaf22e5c4a20ac0dd5dc2c62c7902b` | `edbaf78ae1281435ac91c5216801f64967222bc5` | 0／一致 |
| #7 | `3d7196ceff677cb360bf8cd920e99154ede77cf5` | `6d5aca223d2bb4882e274b4d0d1256d25723ae90` | `32ea92bca9d5d2439969bc19014aea545c7df430` | `941002372380344507e503407916ec9a6edf9900` | 0／一致 |
| #10 | `15719b095c41935abe93141a822bb121ad5b2a03` | `c77926873681917a6f5b6f6aade39c5b84419d5d` | `029accb5c50fca7c7f4579439286edc24eabde30` | `6d5aca223d2bb4882e274b4d0d1256d25723ae90` | 0／一致 |
| #13 | `076cc36c4eb897fc94eaa6709781bfa6eb5636d8` | `5c5ecfe7bf9da345b15ac7b042fac3422096286d` | `587843ee571ce1797eb3fe5a9c7302e9d4283bf4` | `c77926873681917a6f5b6f6aade39c5b84419d5d` | 0／一致 |
| #15 | `fe3fb47fb801e80bfb239ae72eee66ae9b65042a` | `e2b9cef4f0c6f0382f78a9eaeb420691c708d696` | `54f56b4098f686d9819f0ac277b09e5f8a8bd8f6` | `5c5ecfe7bf9da345b15ac7b042fac3422096286d` | 0／一致 |
| #17 | `52319e160efee1f83e1dd7960e47d62ea52d9e96` | `abda488840ca95e2baf7f4fec61b6194ac34b737` | `21ef114ce7346928b99d1ced26a36ac73c7a5d28` | `e2b9cef4f0c6f0382f78a9eaeb420691c708d696` | 0／一致 |
| #21 | `d08b71295b0d4b6b8d82a2ca11c2762ea7842c4c` | `0e6d37ff44c1f12b6986bcb5b8974129114b9419` | `d6be85a3d83687b971c09be31e1ff39177179bc9` | `abda488840ca95e2baf7f4fec61b6194ac34b737` | 0／一致 |
| #24 | `fd5911f67b7411facc2889e93c6e170bbdc2f6d6` | `108483031571e2a9249821e56a08daa03e4b557b` | `feaa2170079ba87864fe7512c89f12c2c4a4f8b1` | `0e6d37ff44c1f12b6986bcb5b8974129114b9419` | 0／一致 |
| #26 | `e95a86e66ce859abfc53648fccc7953d6984804f` | `5e1b6f2c4abbd6b4f7c043fdaedb88c5173593b9` | `bdd73c0b28ddeac780da4d0f651a0f380d54d191` | `108483031571e2a9249821e56a08daa03e4b557b` | 0／一致 |
| #28 | `1ba454d49de7a8d002d362fa2d5cf8f8dddb134d` | `5178491081d1e2c0c78a6dfd1b512f15e7a6c8fd` | `8fed7a15a429a41aba97c494dfc82a804e261b27` | `5e1b6f2c4abbd6b4f7c043fdaedb88c5173593b9` | 0／一致 |
| #30 | `606bf8e7abc116162c195aed6023115a5f944b6c` | `2faf561e8b98bfaf11a3ed92948afc1a98fc8c97` | `6c151afdd662081b81a77da82cfed57a028d70dc` | `5178491081d1e2c0c78a6dfd1b512f15e7a6c8fd` | 0／一致 |
| #32 | `3709a98790138f6225e97509f34b3ba143461d8b` | `cb1b80c7f39e3d3ba1126aee34a509c1e3556c64` | `11cddf08f43b39fdd23b1915a7436db5a48a496f` | `2faf561e8b98bfaf11a3ed92948afc1a98fc8c97` | 0／一致 |

远端分支依赖和每层实际文件差异数如下；完整A/M/D路径列表见 `merge-simulation.json`，不是合并后累计文件数。

| 层 | head分支 | 当前base分支 | 本层变更路径数 |
| --- | --- | --- | --- |
| #6 | `import/05f-reviewed-prototype` | `main` | 135 |
| #7 | `ci/05f-independent` | `import/05f-reviewed-prototype` | 1 |
| #10 | `feat/05f-service-entitlements-apimart` | `ci/05f-independent` | 56 |
| #13 | `feat/05f-complete-input-and-plans` | `feat/05f-service-entitlements-apimart` | 11 |
| #15 | `fix/05f-v15-stage-a` | `feat/05f-complete-input-and-plans` | 14 |
| #17 | `feat/05f-v15-stage-b-service-wiring` | `fix/05f-v15-stage-a` | 28 |
| #21 | `fix/05f-c01-trusted-proxy` | `feat/05f-v15-stage-b-service-wiring` | 12 |
| #24 | `feat/05f-demo-account-controls` | `fix/05f-c01-trusted-proxy` | 15 |
| #26 | `feat/05f-demo-confirmed-flow` | `feat/05f-demo-account-controls` | 20 |
| #28 | `fix/05f-cost-image-safety` | `feat/05f-demo-confirmed-flow` | 17 |
| #30 | `fix/05f-consistent-backup` | `fix/05f-cost-image-safety` | 10 |
| #32 | `fix/05f-dependency-browser-ci` | `fix/05f-consistent-backup` | 21 |

最终本地merge `cb1b80c7f39e3d3ba1126aee34a509c1e3556c64` 的tree等于PR32 tree，内容diff为空。这证明本次顺序在当前main上可无损合成；不保证未来远端改变后仍无冲突，也不保证采用squash/rebase会得到相同提交图。真正合并前须重新核对所有head、base和CI，并取得独立批准。本轮不调整任何PR base。

历史PR #1（旧D后端）不在主链；#5（五份规划）、#8（两份契约）做语义审计，不物理合并其过时文本。具体保留、覆盖及待定事项见现行制作方案第7节。#8应相对其PR6父基线比较，不能按main差分误算为新增135个产品文件。

## 4. 免费测试证据：复用与本次执行分开

本次没有重新安装依赖、下载浏览器或重复运行整套产品测试。Issue33允许复用已审核Actions；依据是全部产品文件与PR32精确同树。本次实际执行的是Git模拟、树/文件/保护快照/文档链接/审核包完整性校验，不能把它们包装成第二次150项服务或97项浏览器重跑。

以下5次Actions均绑定PR32精确head，当前查询均为SUCCESS；原始job日志、run/job元数据与产物摘要留入本次审核包：

| 原始运行 | 范围 |
| --- | --- |
| [40275213489](https://github.com/bin0404/marketing-copy-generator/actions/runs/40275213489) | 05F浏览器PR CI：97项、43条剪贴板断言；完整标志true，pageErrors为0 |
| [40275213423](https://github.com/bin0404/marketing-copy-generator/actions/runs/40275213423) | 05F PR CI：类型、双模式构建、Mock、安全及备份恢复 |
| [40275213465](https://github.com/bin0404/marketing-copy-generator/actions/runs/40275213465) | 根项目PR CI：14项、TypeScript、构建及依赖审计 |
| [40275177532](https://github.com/bin0404/marketing-copy-generator/actions/runs/40275177532) | 05F push CI |
| [40275177503](https://github.com/bin0404/marketing-copy-generator/actions/runs/40275177503) | 根项目push CI |

| 核实结果 | 解释及未覆盖部分 |
| --- | --- |
| 服务150通过；CI驱动防护5通过；根14通过 | 免费合成数据/Mock；不是正式认证、支付或供应商真实调用 |
| 业务34 PASS＋3 DEFERRED | U07销售刷新、U11品牌引用刷新、U26旧账户跨日继续暂缓，不计通过 |
| 浏览器97＋剪贴板43通过 | Linux Chromium六套既有用例；不等于所有浏览器、设备与动效验收 |
| 根与05F依赖审计均0公告 | 当次registry审计快照；不覆盖全部原生组件未知漏洞、许可证或以后新增公告 |
| C07两个不安全反例按预期失败；18表＋资产恢复一致 | 合成SQLite/WAL、费用账本/额度/任务，unknown预留20 microUSD保持；不是生产RPO/RTO或真实用户备份演练 |
| PR32 Mac历史18对静态截图／189文件保护记录 | 保留原来源，不在本次重跑；ChatGPT的Review明确未逐件查验完整Mac ZIP，不标成其独立验收 |

原始浏览器产物12629319987的SHA-256为 `3a16e2df4278bfb895583d0b5cc3a146bd2001b702468aa1bb79b6f0617ffa0f`；05F产物12630021646为 `a8aa6cc0af1691693002ef3fcbdcd6fc2d82ae73ed49964b3613579e9c76e9f4`。本轮只读既有原始ZIP并与新查询GitHub digest核对、CRC检查；不是重新生成这些产物。根审计产物12630086404本轮直接下载核对。小审核包只收必要日志和JSON，省略截图大文件；不能将裁剪后的包称为原始产物ZIP。

新文档Draft PR的根项目push／PR CI会按既有配置触发；本批未改变05F路径，05F和浏览器工作流按原路径过滤，不要求为文档强制重跑。最终实际运行链接与结论附在交付清单，未完成时不得写成功。原始审核：[PR32 Review 5648700257](https://github.com/bin0404/marketing-copy-generator/pull/32#pullrequestreview-5648700257)。

## 5. 发布准入与风险分级

本节P0/P1/P2表示后续发布优先级，不是本轮已发现新代码漏洞或自动授权施工。

| 层级 | 当前判断 | 进入下一步前的最小条件 |
| --- | --- | --- |
| 隔离本机免费演示 | 已有演示及Mock证据可以供审核 | 继续明确“模拟身份／免费Mock”；保留当前启动保护，无真实Key |
| 对外免费演示 | 尚未部署、尚无发布批准；待单独准入审查 | 明确静态入口、是否启用服务、是否隔离旧注册API；代理/防刷、隐私声明、访问与资源成本边界，域名和大陆网络实测 |
| 正式付费生产 | **NO-GO** | 身份验证、支付、供应商授权/费率、数据治理/运维、合规及生产安全全部独立验收；另行授权真实调用和部署 |

| 优先级／风险 | 当前证据及限制 | 最小解决任务／责任及验收 |
| --- | --- | --- |
| P0 真实账户及支付延期 | UI演示不提升真实server tier；后端旧注册登录路由仍存在；支付订单/回调尚未实现 | 发布负责人先选“纯静态演示”或“隔离Mock服务”范围；后端另批邮箱验证与会话、支付验签/订单方案；不得直接打开收费开关 |
| P0 真实成本上界 | C03预留与unknown对账已Mock验，真实费率/tokenizer及异步价格不确定 | 用户/后端单独批准费率、最坏输出成本、并发累计预算和对账数据；先免费夹具，再另行批准费用受限实测 |
| P0 商业授权与大陆无VPN | 没有完整APIMart SaaS授权、转售/生成内容权利及中国大陆可达性实测 | 产品/合规取得书面条款；技术记录大陆多网络的无VPN访问、资源CDN/API可达与失败降级；本轮不代作法律结论 |
| P0 隐私、AI标识与正式发布审批 | 合成测试不能证明真实用户数据合规；没有生产验收 | 按实际部署地/运营主体核对适用要求、隐私/删除/日志/备案及AI标识；获用户批准再开发可见变化 |
| P1 解码隔离与容量 | 完整解码和统一容量已验，OS级CPU/RSS以及多主机上限未验 | 运维/后端设计资源隔离、超时及压力测试；不以单进程Mock代替进程/容器资源边界 |
| P1 生产备份恢复 | C07合成18表资产一致；生产RPO/RTO、加密保留、异地恢复未验 | 用户确定恢复目标和保留周期；运维提供受控恢复演练、密钥/权限/删除与监控方案 |
| P1 未覆盖格式和功能 | XLS/XLSX实际解析、真实品牌风格学习、图像效果/导出、3项DEFERRED等未正式验 | 产品逐项确认必要性与验收，后端/前端另批最小实现；不改变05F/V15视觉 |
| P2 平台及历史文档治理 | 快手/淘宝正式名单未定；视频号未恢复；旧PR仍含过时文本 | 用户明确名单；现行索引先覆盖说明，未来另批旧PR关闭/归档，不擅自删历史 |
| P2 持续安全与完整视觉/性能验收 | npm公告0、静态字节一致只是特定层级证据 | 跟踪上游公告与原生许可；必要时另批多浏览器、无障碍与性能测试，保护已确认设计 |

正式生产延期事项也不等同于必须为当前免费演示立即开发真实登录/支付。应先确定免费演示的最小对外边界；旧D的ADMIN_ACCESS_TOKEN方案不能替代05F owner和会话校验。

## 6. 小体积脱敏包与复核方法

本地交付清单记录最终文档SHA、tree、Draft PR链接、新CI结果、ZIP大小及SHA-256。审核包只包含两份新文档、相对PR32的补丁、12层模拟记录/日志/小bundle、关键来源元数据、原始GitHub CI日志与必要产物JSON、264文件基线清单和最终清单、视觉保护子清单、工作区别名校验及验证脚本。

不打包完整产品源码、node_modules、重复截图、历史完整ZIP、私人数据库、.env、密钥、Cookie、授权header或私人绝对路径。GitHub原始日志若无需脱敏保留原字节及哈希；本地路径摘要明确标记脱敏，原始私有快照留本机，不上传GitHub。GitHub只推送两个新Markdown，不上传证据ZIP或私有日志。

独立审核步骤：在另一个隔离克隆取得PR32精确提交；校验包的SHA-256及逐文件清单；应用文档补丁，验证仅新增2个Markdown且tree等于交付清单；核对模拟bundle前置提交，读取12个merge的父节点与tree；复查Actions的head、结论、产物digest和摘要；对照现行方案的不可变SHA源码链接。合成数据证据不是生产数据库。

## 7. 回滚与停止线

本次改动只有文档，回滚不涉及数据库、账本、资产、会员或应用状态。未合并时停止采用/关闭本次Draft PR需要新的用户操作授权，本轮不关闭。若将来需要撤销文档提交，以独立分支生成只删除这两份文档的revert供审查，不能reset main或改旧PR历史。

模拟每一步的回滚点已列于表3；需要复查时在新的临时工作树checkout对应提交即可，不触碰历史工作区。`simulation-only.bundle`依赖既有远端主链提交；先获取这些精确提交，再运行 `git bundle verify`，不能当作包含完整仓库的备份。

本轮完成文档Draft PR及小审核包后停止，交ChatGPT独立审核。后续任务表只是安排建议，不能据此自动合并、部署、开通真实付费资源、恢复正式认证/支付或修改Figma设计。
