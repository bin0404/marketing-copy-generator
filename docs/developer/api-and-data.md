# 云笔工坊AI｜接口与数据参考

作者：李斌

## 真实 API 清单

以 [http.ts](../../prototypes/05f/server/http.ts) 为准。下表路径均以 `/api/05f` 为前缀；成功码不代表正式生产验收。服务前端通过同源相对 URL 和 `credentials: same-origin` 请求。没有开放 CORS 登录方案。

| 方法与路径 | 输入／输出 | 权限与限制 |
| --- | --- | --- |
| GET `/session` | 用户、CSRF、entitlement；200 | 可建立 guest 会话，所以并非绝对无写入的 GET；匿名防刷 |
| POST `/auth/register` | contact（email 或 phone）、password、nickname；200 | 留存实现：未验证邮箱/手机；本版 UI 不调用，非正式认证 |
| POST `/auth/login` | contact、password；200 | 留存真实口令校验；不能与演示登录混淆 |
| POST `/auth/logout` | 清 cookie；200 | HTTP 会话登出，和本地演示登出不是同一操作 |
| PUT `/profile` | nickname、role、brand、bio；200 | 非 guest，会话＋CSRF |
| GET `/entitlements` | 当前 owner 权益／剩余额度；200 | 真实服务 tier，paymentEnabled 为 false |
| POST `/creation/estimate` | platforms、versions、imageCount；200 | 不建任务不扣额度，finalAuthority 为 server，currencyCost 为 null |
| GET `/state/{sales|brands|library}` | `{rev,value}`；200 | 当前 owner；空状态 rev=0、value=null |
| PUT 同上 | `{rev,value}`；200 | 非 guest，Idempotency-Key，结构与容量校验、乐观并发 |
| GET `/resources/{brands|library}/{id}` | 单资源；200 | 当前 owner 查找，不能仅凭客户端 id 越权 |
| POST `/jobs` | GenerationInput；202 | Idempotency-Key，预留额度与任务；202 不代表成功交付 |
| GET `/jobs/{id}` | 状态、请求数、交付数、outputs、error、周期；200 | 当前 owner |
| POST `/jobs/{id}/cancel` | 结算本地已交付结果；200 | 当前 owner＋CSRF；不能保证撤销供应商已发生费用 |
| POST `/assets` | JSON `{base64}`；201 | 非 guest；统一图片解码与容量检查 |
| GET `/assets/{id}` | 原图片字节；200 | 当前 owner；不是公开 CDN URL |

除 `/session` 引导外，接口要求有效服务会话。所有非 GET/HEAD 请求要求精确 Origin、JSON Content-Type、会话和 CSRF；`X-05F-Owner` 只是额外一致性检查，不能赋予权限。Host 也必须等于 PUBLIC_ORIGIN 的 host（含端口）。一般 JSON 上限 2,100,000 bytes，资产 JSON 上限 14,000,000 bytes；解码后图片另有 10 MiB 上限。

Cookie `yb05f`：HttpOnly、SameSite=Strict、Path=/api/05f、7 天；只有 HTTPS origin 设置 Secure。本地 HTTP 测试不证明公网 HTTPS 配置通过。session token 数据库存哈希；不要把 cookie、CSRF 或会话数据库写入公开证据。

统一错误形状为 `{ "error": { "code": "…", "message": "…" } }`。常见类别：400 输入/JSON/图片无效；401 会话失效；403 Origin/CSRF/身份权限；404 资源或路由不存在；405 已匹配路由的方法不支持；409 额度不足（QUOTA_EXHAUSTED）、owner变化、修订或幂等冲突；413 请求/资产超限；429 防刷并带 Retry-After；未知异常 500 SERVER_ERROR。成本和供应商失败还可能表现为**任务状态**错误，不能只检查 HTTP 202。具体 code 源于各服务 `ensure`，不要依赖中文 message 做分支。

### 幂等与并发

`Idempotency-Key` 8–128 个字母数字、下划线、冒号或连字符。状态保存以 owner＋key 和规范化 `{kind,value,rev}` 摘要判定；相同重试返回原结果，异内容同 key 返回 IDEMPOTENCY_CONFLICT。rev 不匹配返回 REVISION_CONFLICT。生成同 key 不重复排队，前端保留 pending key/job id，网络未知先查询原任务，不盲目换 key 重试。数据库事务使用 BEGIN IMMEDIATE；状态、历史、operation 原子写入。

### 未存在的接口

正式邮箱验证码／找回、支付订单／回调／退款、HTTP 升级 tier 和跨设备 `/drafts` 均未实现。`Store.grant` 是受信本地方法，不是可暴露给用户的升级接口。[C04 草稿契约](../../prototypes/05f/docs/issue29-future-draft-sync.md) 的 POST/GET/PUT/DELETE `/drafts`、If-Match、列表游标只是未来设计；本页不提供伪造 curl 成功示例。机器可读 OpenAPI 文件也尚未建立。

## 完整创作输入与计量

[creationInput05f.ts](../../prototypes/05f/src/shared/creationInput05f.ts) 定义平级字段：

| 类型 | 字段／限制 |
| --- | --- |
| 完整文本 | prompt、facts 最长 16000 字符；product、topic、goal、wordCount、specification、audience、campaign、contentKind、imageStyle、writingStyle 最长 2000 |
| 文本列表 | keywords、tags、sellingPoints、tone；最多100项、每项1000字符 |
| 字数 | minWords/maxWords 非负安全整数，下限≤上限；unlimitedWords 与具体上下限冲突时拒绝，不静默清空 |
| 语气／尺寸 | toneTraits 最多50项、强度0–100；imageDimensions 1–16384整数，是期望值，不承诺真实输出像素 |
| 平台 | platformRequirements 最多8项；platforms 去重最多8，versions 1–5；文案 count=平台数×版本数 |
| 图片 | imageCount/count 0–9；referenceIds 最多14且唯一；size 为允许比例，resolution 2K/4K；auto 必须有参考图 |
| 关联 | brandId＋brandRevision 精确修订；marketing 摘要；需服务端校验 owner 和内容，客户端选择不等于授权 |

buildCreationInput 保留完整 prompt 与其他字段，selection 和 draft 中同名不同值时拒绝，不猜测谁覆盖谁。图片 0 张直接完成空结果，不调用图片供应商也不扣图片额度；无参考图时 APIMart maxBatch=1，2–9张拆成独立子任务；有参考图时 maxBatch=15−参考图数。默认模型只是当前适配器配置，不代表已实付验证或冻结商业许可。

[policy.ts](../../prototypes/05f/server/policy.ts) 与 [membershipView05f.ts](../../prototypes/05f/src/shared/membershipView05f.ts) 的产品基线：

| 档位 | 月／年价格（人民币） | 文案 | 图片 | 方案 | 品牌容量 |
| --- | --- | --- | --- | --- | --- |
| guest 访客 | 免费 | 2/自然日 | 0 | 0 | 0 |
| free 注册免费（当前演示） | 免费 | 30/自然月 | 0 | 0 | 1 |
| professional 个人专业 | 39／329 | 300/自然月 | 25/自然月 | 12/自然月 | 3 |
| merchant 商家进阶 | 99／899 | 1000/自然月 | 60/自然月 | 40/自然月 | 10 |

周期按北京时间 UTC+8；年付只改变价格显示，不一次发放全年额度；brands 是存量容量，不是月新增次数。模型成功交付才结算会员用量，预留与 used 分开；复制、查看和普通编辑不扣生成份数。供应商实际费用是另一账本，失败结果可能仍产生成本。P05 演示用量可篡改，不能用于真实计费。

## SQLite/WAL 与资产

[database.ts](../../prototypes/05f/server/database.ts)：`DATA_DIR/05f.sqlite`，WAL、foreign_keys=ON、busy_timeout=5000，文件0600、目录0700。18 表如下，实际建表 SQL 是字段／索引的权威来源；当前不是 ORM migration 框架，备份按精确 schema hash 校验。

| 表 | 责任 |
| --- | --- |
| users | contact 唯一、salt:scrypt 口令、tier/expiry；没有已验证邮箱凭据 |
| guest_sources | guest 与限流来源关联 |
| sessions | token 哈希、owner、csrf、到期 |
| states | owner＋domain 当前值与 rev |
| state_history | 历次状态 |
| operations | 幂等写入请求摘要与返回值 |
| quotas | 周期内 used/reserved |
| jobs | owner、输入、状态、数量、周期及交付 |
| usage_ledger | 每个任务成功／释放的用户用量结算 |
| parts | 供应商拆分任务和重试恢复状态 |
| provider_costs | 费用预留与实际结算 |
| provider_cost_details | 每部分费用明细 |
| provider_cost_events | 费用对账事件与证据引用 |
| limits | 持久限流计数 |
| worker_leases | worker 租约 |
| retention_retry | 供应商成功但资产留存需重试 |
| settings | 资产根路径、紧急停机等运行状态 |
| assets | owner、哈希路径、类型／大小，原文件在 DATA_DIR/assets |

任务状态：reserved、running、unknown、completed、partial、failed、canceled。unknown 不能当失败释放所有成本再重发；已收到的供应商结果先持久化，再留存资产。账本与资产引用一致性见 [备份章节](security-and-operations.md)。生产数据、会话及成本明细不上传公共 CI。

## 浏览器持久化与刷新边界

| 位置／键 | 范围和格式 | 边界 |
| --- | --- | --- |
| localStorage `yunbi-v2-p02-snapshot-v1` | schema=1、revision、payload；销售记录、停业标记、商品品类、摘要和导入批次 | 原型完整快照；非账户云数据 |
| localStorage `yunbi-v2-p03-snapshot-v1` | schema=1、revision、payload；品牌、修订、选中项和 P01 引用 | 同一浏览器恢复一致，非跨设备 |
| sessionStorage `yunbi-v2-p04-library` | schema、works、stash、editor | 原型作品刷新保留；关闭标签页不可当永久云备份 |
| localStorage `yunbi-v2-account`／`yunbi-v2-prefs` | 账户显示、用量周期、设置 | 服务身份不信任这些值；偏好跨标签同步 |
| localStorage `yunbi-v2-demo-identity`／`yunbi-v2-demo-usage` | 本地演示身份／周期用量 | 登出撤演示权限，保留历史业务数据；不能提权 HTTP |
| sessionStorage `yb05f-creation-v1:<owner>` | version=1、owner、value、numbers | 服务模式创作草稿；换身份清旧草稿；无正式跨设备同步 |
| sessionStorage pending job／last-copy 键 | [generationService05f.ts](../../prototypes/05f/src/candidates/c05f/generationService05f.ts) | 按 owner 恢复请求；unknown 继续查询；不是云草稿 API |

[prototypeSnapshot05f.ts](../../prototypes/05f/src/shared/prototypeSnapshot05f.ts) 在 Web Locks 内读最新快照、验证并试算、先持久化成功再发布内存状态。最大 UTF-8 2 MiB；损坏、回退 revision、同 revision 异内容、写入失败或不支持锁时拒绝保存，保留原始坏数据并提示，不能报告成功。跨标签 storage 事件重读。旧 session 摘要只读兼容，不能凭摘要重建丢失的完整记录。服务模式仍走 HTTP/SQLite，不误写这两个原型快照。U07/U11 已于 PR #38 直接验收。
