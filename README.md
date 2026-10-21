# 营销文案生成器 · 安静书桌

保留已确认的 D 款 React 界面。本分支加入私有访问后台与 DeepSeek 官方 API 适配层，**默认关闭真实生成**。已通过模拟响应测试，不代表真实 API 已调用成功或网站已上线。

## 当前能力

- 同域 `POST /api/copy/generate`：整体生成、单独标题、单独正文、扩写、精简，固定 `deepseek-flash`，关闭思考模式，限制输出 token，不自动重试或换模型。
- 服务器校验输入、单行标题、正文实际 10–300 字范围及扩写/精简方向。计数沿用原工程的非空白 Unicode 码点规则。
- 自由标签可留空；全文仍按“标题、空行、正文、空行、标签”组合。用户可以编辑、复制、下载带 BOM 的 TXT。
- 私有访问凭证登录、HttpOnly 会话、来源校验、持久化每日配额、分钟限流、全局并发租约、超时、脱敏错误与紧急关闭。
- **真实配图暂停**：CogView-3-Flash 虽标价免费，但官方用户协议第七节第 2 条限制非付费功能用于非商业个人研究学习，尚无本产品营销用途的商用授权。0 张请求直接返回空数组；1–9 张明确返回未启用，不调用智谱或收费替代模型。
- 原有程序绘制配图、预览、PNG/ZIP 下载和演示失败入口仅保留在显式开启的本地演示模式，生产构建不启用模拟模式。

事实约束使用系统提示和新增数字/高风险承诺检测。它们不能证明语义完全真实；模型结果仍须人工核对商品功效、销量、价格、成绩等，拒绝结果不会自动修补或再次扣费。

## 本地开发

Node.js **22.16+**、pnpm **10.34.7**，推荐 Node 22 最新补丁版以与容器/CI 一致。

```bash
corepack pnpm install --frozen-lockfile
cp .env.example .env.local
corepack pnpm dev:server
# 另一个终端：
corepack pnpm dev
```

Vite 将 `/api` 代理至 `127.0.0.1:3001`。使用 `http://localhost:5173` 时 `APP_ORIGIN` 保持示例值；改端口或主机必须同步修改 `APP_ORIGIN`，不可用通配来源。

`.env.local` 内设置随机的 `ADMIN_ACCESS_TOKEN`（至少 32 字符），由管理员私下提供给使用者，在页面密码框中验证。**此访问凭证不是 DeepSeek API Key**，不存 localStorage，不要在聊天、日志或 Git 中传递。会话 30 分钟有效；轮换访问凭证会使所有旧会话失效。

无需真实凭证即可执行全部自动化测试。真实 API 测试必须先获得明确许可，并安全配置 `DEEPSEEK_API_KEY`、确认当前模型后设置 `DEEPSEEK_MODEL_VERIFIED=true`，最后开启 `AI_GENERATION_ENABLED=true`。不要把任何服务端密钥放进 `VITE_*`。

若只复核旧前端演示：在本地 `.env.local` 设置 `VITE_DEMO_MODE=true` 后重启 Vite。演示内容明确标为模拟；该开关在生产构建中无效。

本地配额使用 `.data/quota.sqlite`，重启保留。生产环境必须配置 CloudBase 数据库，**禁止用容器临时文件充当持久化配额**。

## 验证

```bash
corepack pnpm test
corepack pnpm run typecheck
corepack pnpm build
```

原有 14 项测试全部保留，新增 API 适配、边界、认证、配额、错误等测试。测试使用注入的模拟 HTTP 响应，不访问模型服务。前端、测试文件、后端均纳入 TypeScript 检查。

## 部署与待办

采用中国大陆 CloudBase 云托管作为优先部署目标；一个容器同域提供静态页面与 API，页面资源不依赖外部 CDN。包含多阶段 `Dockerfile`、`.dockerignore`、数据库初始数据与人工审核配置清单。

GitHub Actions 的 **Prepare CloudBase container (no deployment)** 仅手动构建、测试并导出容器，不部署、不创建云资源。已有 Frontend CI 继续运行测试、类型检查与构建（现在也包含后端）。

详见：

- [后端与 CloudBase 部署说明](docs/后端部署说明.md)：环境变量、安全边界、费用和发布步骤。
- [官方模型与平台核验](docs/官方服务核验.md)：2026-10-21 官方资料、免费图片商用限制与接口参数。
- [后端交接说明](docs/后端交接说明.txt)：实际 API 协议。

尚待用户决定或授权：图片商用方案；CloudBase 账号/地域/配额数据库访问；实名认证、域名备案及费用；安全凭证；小额真实 API 验收；大陆网络与生产部署验收。本次不购买域名、不创建收费资源、不发布网站。
