# 云笔工坊AI｜系统架构与模块

作者：李斌

## 边界与入口

历史“电商营销文案生成器”现名云笔工坊AI。GitHub `main` 根目录保留旧 D；Figma Make 的独立 Git 历史通过 PR #6 导入 `prototypes/05f/`，没有强行合并两套历史。05F 是 05 主体、08 信笺布局和 06 Logo／按钮的确认设计；V15 是设计来源标记，PR #15 兼容导入、PR #17 接线，不是软件已发布的 v15。

| 层 | 入口／职责 | 约束 |
| --- | --- | --- |
| 根旧 D | [根 package.json](../../package.json)、[src](../../src) | 单独构建、测试、保留；不作为新功能基线 |
| 05F 浏览器 | [src](../../prototypes/05f/src)、[router.ts](../../prototypes/05f/src/app/router.ts) | React 19、Vite 8.1.6、Tailwind 4；hash 路由；视觉不可随技术修复重做 |
| 统一输入与模式 | [creationInput05f.ts](../../prototypes/05f/src/shared/creationInput05f.ts)、[service05f.ts](../../prototypes/05f/src/shared/service05f.ts) | 平级输入；构建期开关 `VITE_05F_SERVER=true` |
| 服务进程 | [start.ts](../../prototypes/05f/server/start.ts)、[http.ts](../../prototypes/05f/server/http.ts) | 单机 Node HTTP、loopback、会话／CSRF／owner 验证 |
| 事务与任务 | [database.ts](../../prototypes/05f/server/database.ts)、[engine.ts](../../prototypes/05f/server/engine.ts) | SQLite/WAL、额度与供应商成本分账、任务恢复 |
| 供应商／文件 | [providers.ts](../../prototypes/05f/server/providers.ts)、[assets.ts](../../prototypes/05f/server/assets.ts) | Mock 注入；真实适配器保留但启动保护；受控原图保存 |

## 页面定位

下面的源码都位于 `prototypes/05f/src/candidates/c05f/`。刷新／前后退由 hash 路由处理；未知 `fusion` 子路径回旧工作台，未知 account 子页回 profile；不能把 fallback 误记作目标页已实现。

| 页面 | hash 路由 | 组件与数据入口 |
| --- | --- | --- |
| P01 V15 工作台 | `#/fusion/studio` | [Studio05F.tsx](../../prototypes/05f/src/candidates/c05f/studio/Studio05F.tsx)、[generationService05f.ts](../../prototypes/05f/src/candidates/c05f/generationService05f.ts) |
| P01 旧工作台 | `#/fusion` | [Workbench05F.tsx](../../prototypes/05f/src/candidates/c05f/Workbench05F.tsx) |
| P02 营销分析 | `#/fusion/analytics` | [salesStore05f.ts](../../prototypes/05f/src/candidates/c05f/salesStore05f.ts)、[sales05f.ts](../../prototypes/05f/src/candidates/c05f/sales05f.ts) |
| P03 品牌中心 | `#/fusion/brand` | [brandStore05f.ts](../../prototypes/05f/src/candidates/c05f/brandStore05f.ts) |
| P04 作品库 | `#/fusion/library` | [libraryStore05f.ts](../../prototypes/05f/src/candidates/c05f/libraryStore05f.ts) |
| P05 我的账户 | `#/fusion/account`，`/plan`、`/prefs`、`/help` | [accountStore05f.ts](../../prototypes/05f/src/candidates/c05f/accountStore05f.ts) |
| 辅助登录／会员方案 | `#/fusion/login`、`#/fusion/plans` | [DemoLogin05F.tsx](../../prototypes/05f/src/candidates/c05f/DemoLogin05F.tsx)、现有 Plans 入口 |
| 动效实验室 | `#/fusion/motion` | 独立实验展示；D1–D4 不等于已全部进入正式页面 |
| 历史候选 | `#/`、`#/c/<id>/<tab>` | overview 与候选展示，非第六个业务页 |

## 三条数据流

1. **原型**：UI → sales/brand/library store → 浏览器存储。P02 全记录和摘要、P03 档案和引用随 PR #38 改为完整快照，P01 从关联读取摘要／品牌修订。它们不是按真实服务器账户隔离的云数据。
2. **隔离服务 Mock**：UI → `service05f` 获取会话与 CSRF → `/state` 或 `/jobs` → SQLite 事务 → Mock worker → 资产／结果 → 当前 owner 校验后呈现。前端迟到响应和切号输入必须拒绝串到新身份。
3. **本地会员演示**：登录导航 → 独立页确认 → 本地 free；付费导航 → Plans 选专业／商家 → 确认模拟开通 → 本地高级 Mock。登出立即恢复 guest。演示 tier 不成为 HTTP 权限；P05 免费卡片在服务构建中仍走浏览器 Mock。账户密码输入不读取、保存或发送，没有真实订单。

正式身份／支付／真实供应商是延期目标，不是第四条已可运行的生产链路。代码中保留注册登录 API，不代表联系人已验证或 UI 允许正式认证。

## M01–M10 映射

| 模块 | 当前真实能力 | 缺口去向 |
| --- | --- | --- |
| M01 创作输入 | 完整自然语言＋平级字段、数值校验、品牌/营销关联、0–9 图 | [B04](BACKLOG.md)：真实语义冲突与内容质量 |
| M02 品牌 | 档案修订、本地刷新与关联、服务 owner/容量校验 | [B06](BACKLOG.md)：真实 AI 学习和材料授权 |
| M03 营销 | 手工/CSV、统计、销售日历、方案 Mock、摘要过期 | [B07](BACKLOG.md)：Excel 真解析；日历不是自动发布 |
| M04 文案 | 任务、平台×版本、编辑／复制、DeepSeek HTTP 适配 Mock | [B04](BACKLOG.md)：真实质量与成本 |
| M05 图片 | APIMart 适配 Mock、0–9、完整解码、容量控制 | [B05](BACKLOG.md)：真实生成及处理效果 |
| M06 平台 | 六个显示配置＋其他输入、八平台测试、43 复制断言 | [B13](BACKLOG.md)：快手／淘宝名单待定 |
| M07 作品 | 收藏、暂存、恢复、追加版本；local/service 分开 | [B03](BACKLOG.md)、[B08](BACKLOG.md)：云草稿与导出 |
| M08 账户 | 确认式模拟登录／开通、四档权益、服务权限隔离 | [B01](BACKLOG.md)、[B02](BACKLOG.md)：正式认证支付 |
| M09 设置帮助 | 已有音效／动效开关、跨标签同步、提示组件 | [B14](BACKLOG.md)：全触发规则、教学和合规 |
| M10 动态视觉 | 已批准 05F/V15 和独立实验室 | [B15](BACKLOG.md)：集成／性能／无障碍 |

## 产品常量与协作

四档价格、北京时间日／月额度、品牌容量的完整表见 [接口与数据](api-and-data.md)。全局提示词没有权力改它。B站正文包括并入标题、不含标签；微博／知乎正文复制排除隐藏标题和标签；所有平台有复制正文，仅独立标题平台有复制标题，整篇复制保持原规则。实现见 [resultPresentation05f.ts](../../prototypes/05f/src/candidates/c05f/studio/resultPresentation05f.ts)。当前六行配置含淘宝；B站和知乎可用其他平台入口；快手／淘宝政策仍待决定，视频号不恢复。

Figma负责获准设计；Codex负责获准技术实现、测试与文档；GitHub承载版本、Issue、Draft PR、CI；ChatGPT独立审核及协助安排下一工单。此分工不授予任何工具自动合并、部署或付费权限。当前 Figma 在线文件是否同步 GitHub 未重新确认；应核对精确导出包，不用历史 D 冒充。
