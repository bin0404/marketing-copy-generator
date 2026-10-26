# Issue #27：供应商费用、图片内容与存储容量安全核查

作者：李斌  
日期：2026-10-26

## 一、交付结论与精确基线

本轮只修复 C03/C05/C06，采用隔离 SQLite、注入的假 HTTP、免费 Mock 和合成攻击样本。未重做 Issue #25，未修改任何前端页面、Logo、CSS、字体、动效、提示音、会员政策及登录/付费演示流程。**本轮通过不等于正式收费或生产上线通过，生产仍为 NO-GO。**

基线为 PR #26 `e95a86e66ce859abfc53648fccc7953d6984804f`，tree `bdd73c0b28ddeac780da4d0f651a0f380d54d191`。新分支 `fix/05f-cost-image-safety`，堆叠 base 为 `feat/05f-demo-confirmed-flow`。最终 SHA、tree、Draft PR 和该提交的 CI 见 ZIP 的 `delivery.json` 与独立审核报告。

开工核对了 PR #1/#5/#6/#7/#8/#10/#13/#15/#17/#21/#24/#26。20 个已有工作区受保护；两个历史目录的依赖链接和 119 个未跟踪验收文件与上次快照完全一致。按 Issue 停止线报告后，用户明确批准保留并在隔离克隆中继续。没有 reset、stash、clean 或覆盖历史目录。

## 二、先复现再修复

同一个 `server/security-repro.test.ts`、同样三组输入在修复前全部 FAIL，修复后全部 PASS：

| 原问题 | 修复前证据 | 修复后 |
| --- | --- | --- |
| C03 / A06，P0 | 假 DeepSeek 回复含 100 输入、50 输出 token，费用结果为 undefined，未得到测试费率推导的 200 microUSD | 按显式版本测试价格得到 200，保留用量及价格快照 |
| C05 / A04，P1 | 32 字节伪 PNG 仅有魔数/头部尺寸/IEND 字样，未被拒绝 | 在结构检查阶段拒绝，无文件/数据库成功写入 |
| C06 / A05，P1 | 人工元数据表示该用户已用 500MiB，生成转存仍成功 | 与上传统一拒绝；未真正填满用户磁盘 |

原始日志：`before-security-repro.log`、`after-security-repro.log`。开发中保留了首次新增测试的路径编码及溢出样本错误日志、一次既有测试因缺少新价格配置而失败的记录，未将这些记录冒充最终通过。

## 三、C03 费用规则与边界

### 1. 预留上界及真实启用保护

DeepSeek 的预留以**最终完整序列化请求**为输入，包含 system 指令、全部平级创作字段、完整自然语言、已解析品牌快照、批次平台/版本、输出上限，不再使用任意 `unitBudgetMicros × count`。必须给出版本、有效期、USD、输入/输出整数费率和有界输入/输出配置。

本轮模拟公式（单位 microUSD）：

`ceil(((完整请求 UTF-8 字节数 + 1024) × 2 × 输入每百万 token 费率 + maxOutputTokens × 2 × 输出每百万 token 费率) / 1,000,000)`

用 BigInt 计算再检查安全整数，拒绝负数、溢出、过期/缺失价格、超过 maxInputBytes 的序列化请求。输出上限进入实际假请求 body。价格与请求摘要在预占事务内保存，不记录输入明文。

**上述字节/token 安全余量只用于 Mock 验证，尚未获得冻结模型 tokenizer、隐藏推理 token、完整可计费单位和上游费率书面契约，不能证明真实收费上界。** 未自行选择或宣称批准任何真实价格。`ENABLE_PAID_PROVIDERS` 默认 false，原 `CONTACT_VERIFICATION_REQUIRED` 启动门禁逐字节保留。进一步禁止两个供应商适配器使用默认原生 fetch 启用；本轮仅显式注入的测试 HTTP 可用。注入函数是受信服务器代码，不是网页可选择的配置，也不构成真实上线许可。

APIMart 的 `credits_cost` 仅留作 credits，永不乘以美元换算率。真实 `cost` 单位/模型/币种/费率未证实，所以真实调用保持关闭。旧 API 契约测试注入明确的假 USD 响应时，允许在测试域验证向上取整与对账，价格快照标明 `apimart-injected-fixture-only`；这不是 APIMart 正式价格或 credits=USD 的声明。

### 2. 实际用量、未知费用与对账

- 有完整整数 `prompt_tokens`、`completion_tokens`、`total_tokens` 且和数一致时，按该次价格版本推导模拟账单；包括模型内容无效或创作冲突的失败结果。前端用户额度仍只按成功交付结算。
- 缺字段、负数、小数、和数矛盾、费用溢出、未知单位都不默认为零。pending 结果的数字也不作为最终账单。actual 保持 NULL、预留继续有效，status 标记 unknown。
- HTTP 401/402/429、响应超时/格式异常等也不再以“用户失败不扣额度”推断“供应商没收费”。提交结果未知不重发 POST；取消不会抹去成本。既有轮询/转存恢复链继续保留。
- 新表 `provider_cost_details` 保存价格、请求摘要和有限用量；`provider_cost_events` 追加带凭据 ID 的对账记录。原 `provider_costs` 不改列、不重算历史金额、不删除旧账。
- `Engine.reconcile(part, integerMicroUSD, evidenceId)` 仅供受信本机运维代码，无 HTTP 提权/对账入口。相同凭据/金额幂等；冲突拒绝覆盖并启用 emergency-stop。实际费用大于原预留也立即停后续生成。历史账单修订/退款应另行建立审核流程，不能直接覆盖本批不可变记录。

### 3. 六个硬预算与监控

全局/单用户分别有日、月、累计预算。日/月按北京时间；未结费用不论原日期，始终加入每一个后续日/月及累计的暴露额。已知账单归属原预留日；累计总额永不因换日、换月而重置。省略月/累计配置时保守继承日预算，不能省略出无限额度；启动参数默认真实预算全为 0。

预占、预算判断与 parts 状态切换在同一个 `BEGIN IMMEDIATE` 中，多连接/两个独立进程共享同一 SQLite 的最后一份预算竞争已通过。多主机各有本地 DB **不共享预算，不在本批保障范围**；不得以此部署多主。部署前需集中费用账本、进程资源限制与运维监控。

运维核查口径：`provider_costs.actual IS NULL` 的 reserved 总和与条数为未结暴露；按 owner/provider/day 汇总 `COALESCE(actual,reserved)`；检查 settings 的 `emergency-stop`；对照 `provider_cost_events` 凭据和 `provider_cost_details` 价格版本。累计/日/月阈值变更、旧账校正和解除紧急停止必须经独立复核，本轮未提供可被网页调用的管理接口。

## 四、C05 完整图片验证

- 限制原始文件 10MiB，只接受 PNG/JPEG。PNG 校验每个 chunk 长度、CRC、首个且唯一 IHDR、连续 IDAT、末尾 IEND，无尾随内容，不接受 APNG。JPEG 要有 SOI/EOI，再交实际解码器检验扫描数据，不再见到 SOF 就通过。
- 在独立子进程使用固定 `sharp 0.35.5` 完整解码为像素，`failOn: warning`、单页、≤3600 万像素，宽高均 >14px、比例 1:3 至 3:1。GIF/WebP/SVG 不能冒充。比较完整输出尺寸与像素字节数，不能只读取 metadata。
- 子进程硬超时 5 秒并 SIGKILL，sharp 解码超时 3 秒，单线程、关闭缓存，JS heap 192MiB，原始像素输出最多 144,000,000 字节。stdout 只返回小型尺寸/MIME，不传回像素；输入经 stdin，无网络、无图像外传。已有成功校验结果只按完整内容 SHA-256 缓存最多 32 条元数据。
- 这些限制不是操作系统级 native RSS 沙箱；libvips 的 native 内存不受 V8 heap 全面限制。真实部署仍需容器/操作系统进程内存与 CPU 限额。本批没有部署，不把进程隔离说成恶意本地代码的安全沙箱。
- 验证后**保存原二进制字节**，无 resize/crop/重编码。合成 JPEG 仅用于自动化测试，未修改用户图片或页面素材。
- 受控 HTTPS 下载继续绑定解析出的公网 IPv4、固定允许域名、不跟随重定向，并对实际解码 MIME 和 Content-Type 做一致性检查。新增可注入传输只用于 fake HTTP 验收，默认仍是原生 HTTPS。

### 依赖、许可证及维护

锁定 sharp 0.35.5，并记录官方 [Constructor](https://sharp.pixelplumbing.com/api-constructor/)、[安装说明](https://sharp.pixelplumbing.com/install/) 与 [sharp 源码许可](https://github.com/lovell/sharp/blob/main/LICENSE)。sharp 为 Apache-2.0，但预编译 libvips 及所含组件有 LGPLv3、MPL、BSD 等混合声明，不能宣称整个新增二进制只有 Apache 许可。包内 `decoder-licenses/` 保留本机实际下载版本、原始说明与 sharp LICENSE；第三方署名保持原样。

新增 native 解码链必须持续跟踪安全公告和跨平台包。pnpm 锁文件增加各平台可选二进制，并更新原 Vite 的 @types/node peer 解析后缀，Vite/React/Tailwind 的版本未升级。本批完成 Mac 与 GitHub Linux CI 实测，但不宣称已完成商业分发许可证审查或所有平台测试。未向供应商上传任何图片。

## 五、C06 统一存储容量与恢复

- 上传入口移除独立、非原子的 base64 估算检查，由 `AssetStore.save` 对真实原件字节执行统一事务；生成、下载转存和上传共用此路径。
- 默认 owner 500MiB、全局 5GiB，服务端 `ASSET_OWNER_MAX_BYTES` / `ASSET_GLOBAL_MAX_BYTES` 可配置非负安全整数，0 表示不允许新增。所有共享此 DB 的实例应使用一致限额和同一目录；目录通过 settings 中 `asset-root` 绑定，冲突拒绝启动。
- **逻辑额度按每个资产引用原件字节计量。** 重复上传同一图片也计入，跨 owner 不共享免费逻辑额度；磁盘按 SHA-256 物理去重。成功重复同一 job/slot 返回原资产，不重复计量；跨 owner/job/不同内容冲突拒绝。
- 同一 SQLite 写事务中先验证 owner/全局额度和目录物理占用，再写唯一临时文件、fsync、硬链接到内容地址、删除临时文件并同步目录，最后插入资产元数据。不能先无限写文件再失败预算。
- 写盘/数据库失败会回滚元数据并在锁内清理本次无引用文件，不删除既有引用。磁盘满/只读是注入 ENOSPC/EROFS 的免费故障模拟，不声称真的写满或改变用户磁盘权限。
- 重启/下次 save 在同一 DB 锁内清理受控目录中的无引用 SHA 文件和 `.tmp-*`，保留已有引用；进程崩溃最多遗留本次有界文件，恢复后不无限累积。所有写入必须经过该 AssetStore，不能把目录拿来放用户手工文件。其他未知文件不会自动删除，但会计入物理空间。
- 不新增用户删除/过期清理规则，不擅自改变作品保留策略。引用未删除则继续计费；未来删除应在同一事务下移除引用，最后引用消失后才回收物理文件。本批不实现云存储、付费资源或多主机拓扑。

## 六、验证结果

| 验收 | 本轮结果 |
| --- | --- |
| 三条修复前复现 | 0 PASS / 3 FAIL，漏洞真实存在 |
| 三条相同输入修复后 | 3 PASS |
| 旧服务/状态 94 项 | 全部 PASS |
| 新安全测试 | 36 PASS；含上面三条、费用 16 条、图片/容量、多进程竞争、HTTP 上传边界 |
| 服务测试合计 | 130 PASS |
| 根 TypeScript / 构建 / 测试 | PASS / PASS / 14 PASS |
| 05F 前端/服务端 TypeScript、原型/服务生产构建 | 全部 PASS |
| 业务回归 | 34 PASS + 原有 U07/U11/U26 三项 DEFERRED |
| 原浏览器回归 | 97 PASS（24+23+4+4+20+22），errors 全空 |
| 剪贴板原有验收 | 43 条精确匹配 |
| 前后视觉 | 18 对 PNG，逐像素差异全部为 0 |
| GitHub CI | 最终 SHA 的 4 项结果及原始日志附在最终交付总表，未借用旧提交结果 |

浏览器截图为本轮重新运行。before 使用精确 PR26 前端构建快照，after 使用本轮重新构建；两者都通过隔离的本轮 loopback Mock harness 提供服务，仅比较前端，不把 before 说成旧后端攻击复现。登录/选档确认、实际图片与方案 Mock 交付、登出撤权截图在 `demo-flow-e2e/`。静态零差异不代表穷尽所有动画帧；动态与账户流程由原浏览器测试覆盖。

新增测试开发时曾因中文路径 URL 未转文件路径、以及未达到安全整数溢出的错误测试值而失败，已修正测试构造，原日志保留。旧创作输入契约测试补入显式的极小**测试价格版本**以适应新预留要求，原所有字段/交付/失败不扣额断言保持不变，未修改会员规则。

## 七、修改清单、交付与回滚

修改既有 9 个文件：`package.json`、`pnpm-lock.yaml`、`server/providers.ts`、`engine.ts`、`assets.ts`、`http.ts`、`database.ts`、`start.ts`、`creation-input.test.ts`。新增 `costs.ts`、`image-decode.mjs`、四个安全测试文件、`security-worker.ts` 和本文，共 17 个文件。

238 个基线文件中 229 个字节相同；168 个前端/静态资源/根 D 与仓库文件全部不变，旧 39 个 CSS/Logo/主题/动效保护文件全部不变。全部正式认证接口、邮箱验证制作方案和未来支付文档保留；HTTP 只删去旧的两行上传容量估算，未改认证流程。

完整 ZIP 含最终/基线已跟踪源码、完整二进制补丁、Git mode/tree、SHA-256 清单、独立 index 补丁还原证明、修复前后原始日志、所有免费回归/截图、CI 和许可证资料。不包含 Key、Cookie、真实图片、真实用户输入、运行数据库、node_modules 或构建目录。测试固定假账号不是真实用户。

迁移只有两张新增费用明细/事件表，旧费用列与有据金额不变；新增资产根目录绑定设置。未来回滚必须先停止相关 worker、保留数据库及 assets 的一致备份，再在获准分支 revert 本批提交。不要删除新账本/清空 localStorage 或重写用户历史；旧版本可忽略新表，但会重新暴露 C03/C05/C06，仍不得打开付费供应商。迁移到新磁盘目录需由受信运维核实并更新 asset-root，不能自动猜路径。

本轮不修改 main/旧 PR，不合并、不部署、不充值、不启用支付或真实供应商。提交作者/提交者李斌；隔离克隆无邮箱时，按用户规则仅本次使用 `bin@localhost`。完成后立即停止，交 ChatGPT 独立审核。
