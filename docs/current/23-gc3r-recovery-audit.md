# G-C3R｜合并后 local-recovery-e2e 专项诊断

作者：李斌

## 范围与历史

精确 main 基线 `d10e211948513642c5ca5a794ba6182e72d6e432`，Git tree `5272492b2f2207ec690291596e1cdb11831e967b`。不修改产品代码、会员、视觉、B07 或站点。合并后[静态工作流 40757256542](https://github.com/bin0404/marketing-copy-generator/actions/runs/40757256542) 在 `local-recovery-e2e` 失败并跳过最终独立产物比较；同期[浏览器工作流 40757257101](https://github.com/bin0404/marketing-copy-generator/actions/runs/40757257101)成功。旧 [40753516070](https://github.com/bin0404/marketing-copy-generator/actions/runs/40753516070) attempt 1 同测试失败，attempt 2 成功；[40752300257](https://github.com/bin0404/marketing-copy-generator/actions/runs/40752300257) 为不同的视觉源码守卫失败。公开日志不包含子测试原始诊断，具体根因 UNKNOWN。

## 诊断与固定样本

`local-recovery-e2e.mjs` 增加 E01–E08 BEGIN/PASS/FAIL、受限错误类型、仓库相对代码位置、耗时和构建入口 SHA-256。双标签 E04 增加同源、Web Locks 与桥接可用性、20 次结果数量、唯一 ID、刷新前后记录数等数值记录。不提供原始存储内容或凭据。`ci-e2e.mjs` 在失败路径保留脱敏诊断到安全产物；原有断言不降低。

本机 macOS / Node 24.22.0、隔离合成数据：预先固定 E04 单项 5 次、整套 E01–E08 5 次，逐次均 PASS。E04 的五次耗时（进程内阶段累计）927、911、1031、922、1086 毫秒；整套 4814、4985、4886、5389、5053 毫秒。单项模式只跳过其他检查，E04 原断言未变；整套保持完整。未复现不能证明无缺陷，也不能认定环境或时序根因。

新增 GitHub 固定次数诊断工作流将十次结果逐次保存，包括失败，不以自动重试覆盖结果。浏览器、静态工作流保持原有断言；G-C2 原静态基线转为隔离工作树复核，G-C3R 独立清单锁定新测试树及相同静态产物，不覆盖旧清单。各 CI 的实际结论及原始脱敏产物以本 PR 对应运行结果为准。

## 结论与限制

**根因 UNKNOWN；Issue #69 保持 OPEN，合并后静态验收不可据此改为通过。** Chrome、Safari、Edge 真实设备及其他历史风险未补验；不部署或调用付费服务。后续应使用失败时脱敏诊断判断具体断言和代码位置，再区分测试时序、环境及真实产品缺陷；不可预先修改产品或删除失败证据。

## GitHub 首次 PR 运行记录

诊断代码提交 `cd0a3efee981ed3facf8babf3d4e902070fd0d61` 的 [固定样本 40760358992](https://github.com/bin0404/marketing-copy-generator/actions/runs/40760358992) 完成 E04 五次、整套五次，十次均 PASS；[脱敏原始样本](https://github.com/bin0404/marketing-copy-generator/actions/runs/40760358992/artifacts/12847992339) 由 GitHub 按期限保存。这一有限样本仍不足以定位旧失败的根因。

同一提交的[浏览器运行 40760358928](https://github.com/bin0404/marketing-copy-generator/actions/runs/40760358928) 六组 97 项和 `local-recovery-e2e` 均通过，但随后 `local-recovery-visual` 失败，ZIP 步骤跳过。恢复测试[脱敏原始诊断](evidence/gc3r/github-browser-40760358928-recovery.json)记录 E04 同源、锁与桥接可用，20 次返回全部成功、20 个唯一 ID，刷新前后各 308 条。根据 GitHub 安全产物截图重新计算，P01–P03 差异为 0；P04 总差异 4460 像素，其中批准区域外 8 像素，坐标范围 x=1497–1498、y=1102–1172，区域外最大通道差 12/255。截图仅显示像素现象，触发原因 UNKNOWN，不放宽视觉断言。

同一提交的[静态运行 40760359146](https://github.com/bin0404/marketing-copy-generator/actions/runs/40760359146) 在**历史基线** `10560e0` 的视觉子检查失败，原始子进程日志未上传，原因 UNKNOWN；尚未执行后续 G-C2/G-C3R 检查，不能声称静态通过。此失败和 `local-recovery-e2e` 原失败必须分开记录。

## GitHub 第二批固定样本：E04 真实复现

提交 `292342b1257214636c92086e50dfe98c8e1394eb` 的[固定样本 40761229997](https://github.com/bin0404/marketing-copy-generator/actions/runs/40761229997) 按预定次数完整执行：E04 单项 FAIL、PASS、PASS、FAIL、PASS；整套五次均 PASS。失败第 1、4 次都显示两标签同源、Web Locks 和桥接可用；20 次操作均返回成功、20 个 ID 唯一，但刷新前总记录数为 **307**，原断言预期 308。[十次脱敏原始诊断](evidence/gc3r/github-40761229997/)及 [GitHub 产物](https://github.com/bin0404/marketing-copy-generator/actions/runs/40761229997/artifacts/12848526701)保留全部结果。

现有诊断尚未在写入前读取每个标签的初始化行数，也未统计返回的 ID 在持久化快照中的命中数，**不能判断是初始化样本行数波动还是成功返回后丢失记录**。因此继续标记根因 UNKNOWN、不修改业务；下一版诊断增加这些数值，保持 308 的原断言及全部失败结果，不将样本重跑当作修复。

同一 `292342b` 的[浏览器回归 40761230102](https://github.com/bin0404/marketing-copy-generator/actions/runs/40761230102) 通过；[静态运行 40761230064](https://github.com/bin0404/marketing-copy-generator/actions/runs/40761230064) 通过旧基线检查后，在 G-C3R 独立候选视觉子测试失败，原始子进程日志未上传，触发原因 UNKNOWN。该视觉失败与 E04 样本失败分开记录，未调整断言。
