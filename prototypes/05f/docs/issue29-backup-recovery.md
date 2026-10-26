# Issue #29：C07 一致备份与恢复审核、操作说明

作者：李斌
日期：2026-10-26
精确基线：PR #28 `1ba454d49de7a8d002d362fa2d5cf8f8dddb134d`
基线 tree：`8fed7a15a429a41aba97c494dfc82a804e261b27`
开发分支：`fix/05f-consistent-backup`，堆叠基分支：`fix/05f-cost-image-safety`。

## 结论与范围

本轮提供受信本机离线备份、校验、恢复命令，恢复只写入一个此前不存在的新目录。数据库和图片来自同一冻结写入的恢复点，费用预留、未知任务、会员额度和会话不自动清零。全部演练使用合成账户、固定假图片和免费 Mock。最终提交、CI、截图与保护校验记录在交付包 `delivery.json` 和 `审核报告.txt`，该两份导出物避免在提交内部记录自身 SHA。

产品已有文件只改 `server/start.ts`：增加与离线命令共用的数据根目录互斥锁，以及停止接收请求、等待正在执行的请求/worker、关闭 SQLite 的退出顺序。新增 `offline.ts`、`backup.ts`、`backup-cli.ts` 为本机命令；`backup-fixture.ts`、`backup-worker.ts`、`backup.test.ts`、`backup-repro.mjs` 只为合成演练。另有本说明与 C04 未来方案。前端、CSS、图片、动画、会员策略、真实认证/支付接口、供应商保护、依赖及 CI 配置不变。

## 先复现，再验证修复

`server/backup-repro.mjs` 是显式开启的危险旧方法反例，不会接触任何传入的实际数据库。它仅创建自己的临时假数据；两个断言预期失败：

1. WAL 未 checkpoint 时只拷贝主 SQLite 文件，最新已提交记录丢失。
2. 先复制图片，再复制随后发生变化的数据库，产生图片引用存在但文件缺失。

`before-backup-repro.log` 保存 2 FAIL。安全实现的 C07-01 用 SQLite 支持的备份 API 加写锁，验证 WAL-only 数据与所有资产进入同一快照，再修改原假数据并恢复到另一个目录，18 张表归一化指纹一致。这里不声称不安全复制命令本身被修好。

依据：[SQLite Online Backup API](https://www.sqlite.org/backup.html)、[Node.js SQLite backup](https://nodejs.org/api/sqlite.html)。服务和命令需使用支持项目 `node:sqlite` 的 Node 版本；本机执行版本记录在交付元数据，CI 使用现有 Node 22 工作流。

## 一致性与失败边界

1. 正式服务启动时取得 `DATA_DIR/.05f-operation` 独占目录。备份命令使用同一把锁。旧版本服务不认识这把锁，所以操作者必须先确认所有旧/新服务及 worker 均已停止。不得把 `--confirm-stopped` 当作自动停服务。
2. 对旧服务明确停止后，检查无有效 worker lease、无 `submitting`。未结 `unknown` 允许完整保存；不补发、不取消、不结算、不释放供应商预留。`submitting` 返回 `SUBMITTING_REQUIRES_RECONCILIATION`，应另行核实原任务，不能为了备份直接改其状态。
3. SQLite `BEGIN IMMEDIATE` 覆盖数据库验证、受支持的 `backup()` 和资产复制、校验。其他连接的数据库写操作必须等待或失败。资产目录只由已停止的受信服务管理，不能同时由独立脚本改写。此方案不是多机器、多个独立数据库的分布式锁。
4. 核验 schema 指纹和 `user_version=0`、integrity_check、foreign_key_check、owner、任务与用量账本、额度与周期、费用与 part、图片完整解码/大小/SHA/MIME、job/slot 及业务记录的资产归属引用。所有 18 张表记录数与排序后内容指纹进入 manifest；路径重绑定字段仅在指纹中归一化，不忽略其他业务字段。
5. manifest 包含代码来源 SHA、schema、UTC 日期、原数据/资产根路径、文件大小与 SHA、表指纹、任务状态、未结费用数量和预留金额。费用金额为原有 micro-USD 整数；本演练的 `20` 是合成预算，不是真实模型报价。
6. 备份写入本次独有 `.partial-UUID` 目录，文件与目录 fsync 后，原子重命名发布。`COMPLETE` 为 manifest SHA。恢复先核验全部内容，再在自己的临时目录复制与检查，显式更新 `settings.asset-root`/`assets.path` 到目标目录，最后原子发布。
7. 必须另外保存 manifest SHA，并通过 `--manifest-sha256` 固定核对。仅靠备份内可一起被篡改的 manifest 和 COMPLETE 不构成可信来源。SHA 不是签名或加密；源码 SHA 由受信操作者提供，工具校验格式和一致性，不能证明任意 SHA 的业务来源。
8. 拒绝原有目标目录、源/目标包含关系、目录穿越、非规范绝对路径、软链接、硬链接、特殊文件、额外文件、不支持 schema、缺失/损坏文件。目标父目录不能允许组或其他用户写入。恢复要求“目录不存在”，比复用一个空目录更保守。Mac `/var`、`/tmp` 等别名须使用实际路径，不能关闭链接检查绕过。
9. 单文件上限 512 MiB，备份总计最多 6 GiB，最多 50000 个 DB/资产文件，manifest 最多 4 MiB，每张图片仍最多 10 MiB。`--max-bytes` 只能调低总上限，不能提高限制。图片大小和 owner/global 容量策略保持 PR #28 代码不变。
10. 普通失败只清理本次建立的 partial 目录，不删除源文件/备份/未知旧资产。SIGKILL 可能留下 partial 和根锁；它们不会被当成完成备份，也不会自动清除。磁盘故障/断电的所有硬件持久性行为不在本轮保证范围。

## 操作步骤（示例路径不得直接当作用户真实数据）

以下命令从 `prototypes/05f` 执行。操作者先确认授权数据、代码版本及独立的私有父目录，再替换全部示例路径与占位参数。工具不创建云资源、不读取 API Key、不连接供应商，也不暴露 HTTP 备份接口。

1. 用该服务进程的正常停止方式发送 SIGTERM，看到 `drained`，确认进程退出、请求及 worker 停止。不能对未知进程随意执行 kill。保留原 DATA_DIR 不动。获取待备份服务实际代码的完整 SHA。
2. 默认预演只检查路径和参数；不是完整一致性验收，也不会创建目标：

```sh
node --experimental-strip-types server/backup-cli.ts backup --source /absolute/private/synthetic-source --target /absolute/private/backup-new --source-sha SOURCE_COMMIT_SHA --dry-run
```

3. 确认停止后执行备份；保存输出里的 manifestSha256 到独立可信记录：

```sh
node --experimental-strip-types server/backup-cli.ts backup --source /absolute/private/synthetic-source --target /absolute/private/backup-new --source-sha SOURCE_COMMIT_SHA --execute --confirm-stopped
```

4. 完整只读校验：

```sh
node --experimental-strip-types server/backup-cli.ts verify --source /absolute/private/backup-new --source-sha SOURCE_COMMIT_SHA --manifest-sha256 TRUSTED_MANIFEST_SHA256
```

5. 恢复预演会验证所有备份内容，但不会创建目标：

```sh
node --experimental-strip-types server/backup-cli.ts restore --source /absolute/private/backup-new --target /absolute/private/restored-new --source-sha SOURCE_COMMIT_SHA --manifest-sha256 TRUSTED_MANIFEST_SHA256 --dry-run
```

6. 显式同意新资产路径后恢复，不能省略路径重绑定确认：

```sh
node --experimental-strip-types server/backup-cli.ts restore --source /absolute/private/backup-new --target /absolute/private/restored-new --source-sha SOURCE_COMMIT_SHA --manifest-sha256 TRUSTED_MANIFEST_SHA256 --execute --confirm-stopped --rebind-asset-root
```

7. 只有本轮假数据测试可在隔离 loopback 用 `MOCK_PROVIDERS=true`、新 `DATA_DIR` 启动并冒烟验证。真实数据上线需另外审批。本测试检查会话读取、跨 owner 拒绝、图片、已完成任务、额度及未结费用，然后正常退出。恢复不创建订单或提升真实会员权限；演示身份仍由原本地隔离逻辑管理。
8. 进程被强制终止留下锁时，先人工确认源路径和 owner 记录；命令仅在 OS 确认该 PID 不存在时允许解锁：

```sh
node --experimental-strip-types server/backup-cli.ts unlock-stale --source /absolute/private/synthetic-source --dry-run
node --experimental-strip-types server/backup-cli.ts unlock-stale --source /absolute/private/synthetic-source --execute --confirm-stopped
```

PID 复用、锁内容损坏、权限不明确均拒绝；不能自动删除锁绕过。partial 目录保留供诊断，由操作者另行确认后处理，不能混入正式恢复包。

## 测试与证据定位

新增 `backup.test.ts` 20 项通过；原 130 项服务回归保持，总计 150 项。C07-06 对 missing/corrupt/extra 分三项，C07-10 对 ENOSPC/EROFS 分两项，因此编号 C07-01 至 C07-17 对应 20 个测试。原根项目 14 项、业务回归 34 PASS/3 DEFERRED，浏览器及 CI 以最终原始日志为准。

| 证据 | 验证内容 |
| --- | --- |
| `before-backup-repro.log` | WAL 丢失与跨时间点资产引用两项预期失败 |
| `backup-targeted-final.log`、`server-tests.log` | 20 项新增与全部服务测试；并发保存/取消、unknown 预留、完整解码、跨日额度、重复恢复、权限、非法路径、schema/内容篡改 |
| `roundtrip/commands.json`、四份 CLI 日志 | 真正执行 backup dry-run、backup、verify、restore；没有真实用户数据 |
| `roundtrip/synthetic-manifest.json`、`comparison.json` | 主 SQLite/WAL/备份 DB/恢复 DB SHA、资产 SHA、18 张表指纹、未结费用；明确记录原假数据在备份后发生修改 |
| `backup.test.ts` 的 C07-13/14/16/17 | 实际子进程 SIGKILL、并发写锁、恢复后启动/退出、恢复中写满故障；未发布坏目录 |
| `visual/`、`visual-protection.json` | 两模式九路由前后截图、逐像素结果及所有前端/配置字节哈希 |
| `local-before/after.json`、`remote-before/after.txt` | 历史 21 工作区、119 个未跟踪验收文件与原远程分支保护 |

原根项目和 05F 前后端 TypeScript、根构建、05F 原型与服务构建全部执行。测试仅调用 Mock；实际磁盘满/只读以错误注入模拟，真实 SIGKILL 和并发写入用子进程执行，不将模拟故障称作实际系统磁盘满。数据库字节会因为 WAL 收敛、路径重绑定发生变化，因此不能要求源/备份/恢复 DB 文件 SHA 相等；要求资产 SHA 和所有非路径业务记录指纹一致。

证据包不导出运行数据库、原始会话 token、密码或实际用户记录，只保存合成 manifest、表/文件哈希、原始测试输出和可重跑合成脚本。运行脚本自行创建并清理本次假数据；不会清理旧验收目录。

## 回退和未完成的上线事项

本轮未合并/部署，最简单回退是弃用新 Draft PR，继续精确 PR #28 源码。源码和 schema 没有业务迁移；不能对旧工作区执行 reset/clean。若演练恢复后不采用新目录，停止新实例并继续保留原目录和备份；不要将新恢复实例与旧实例同时处理同一批任务。旧版本不会识别新根锁，版本切回前同样必须确认停止全部相关进程。禁止直接删除 unknown 成本或通过重发旧请求“验证恢复”。

本轮未确定生产 RPO/RTO、备份频率、保留期限、加密/签名/密钥托管、异地或对象存储、灾害演练与正式数据隐私策略。未验证真实供应商对账、跨主机写入、真实登录/邮箱/支付或中国大陆无 VPN 网络。数据规模上限内的最坏资源峰值也需要后续实际容量演练。以上均保留为上线前阻断项，不以本地 Mock 通过替代批准。

完成后仅推送本轮独立分支并创建堆叠 Draft PR，停止等待 ChatGPT 独立审核；不自动进入后续阶段。
