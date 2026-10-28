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
