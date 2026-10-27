# Issue #60 脱敏接管核查证据

作者：李斌

[完整报告](../../current/16-sites-account-handoff.md)。platform-observations.json 为本轮工具/UI白名单摘录；截图来自原所有者浏览器，裁切去除私人侧栏和邮箱，未拼接修改画面。用户在核查期间手动公开原站；Codex未执行权限变化。新连接器仍无编辑能力。historical-version.json 为历史来源，不能作当前部署版本证明。

local-docs.json 是提交前检查，commit/tree指当时基线，工作目录已包含本批文档；最终head检查以GitHub CI为准。protected-tree.json证明全部非docs blob/mode不变。MANIFEST-SHA256.json不包含自身，避免循环哈希。没有下载/保存任何访问令牌或完整账号列表。

未运行：产品构建、七页E2E、匿名公网验收、真实收费API；本批没有产品或平台写入，且范围仅权限核查。不能把站点可打开解释为新账号可编辑。
