# 云笔工坊AI｜快速开始

作者：李斌

可选纯静态本地演练：安装下述05F固定依赖与Chromium后，在仓库根先运行 `node scripts/static-demo-readiness.mjs`，再运行 `node scripts/static-host-readiness.mjs`。仅localhost，不是部署命令；详见[托管规则报告](../current/07-static-host-policy-readiness.md)。

## 1. 准备与隔离

需要 Git、Node.js **24.22.0**、pnpm **10.34.7**；浏览器测试固定 Playwright **1.64.1**。版本来自根与 [05F package.json](../../prototypes/05f/package.json)、[浏览器 CI](../../.github/workflows/05f-browser.yml)。本机 macOS 和 CI 都用同一锁文件。不要直接使用碰巧在 PATH 中的 pnpm 11；本机不一定安装 Corepack。

在你选择的空父目录执行，目录已存在则另取新名字，不 reset、不覆盖：

```sh
git clone https://github.com/bin0404/marketing-copy-generator.git yunbi-handbook-lab
cd yunbi-handbook-lab
git switch --detach dd8b2131855cf24df95bdae286c5b7f5662c36ac
git switch -c local/handbook-free-check
git status --short
node --version
pnpm --version
```

上述 SHA 用于复现本手册产品基线；未来开发须使用新 Issue 指定 SHA，不固定沿用旧值。若运行时不符，先按自己已有的运行时管理器安装指定版本。CI 用 `npm install --global pnpm@10.34.7 --ignore-scripts`；这会改变本机工具，已有其他版本时优先使用独立安装路径，不盲目全局覆盖。不得在共享历史目录安装或清理依赖。

## 2. 第一套免费检查（05F 工作目录）

```sh
cd prototypes/05f
pnpm install --frozen-lockfile --ignore-scripts
mkdir -p evidence
node --import ./tests/register.mjs ./tests/regression.mjs
```

预期 `evidence/unit-results.json` 共 **37 PASS、0 DEFERRED、0 FAIL**，ID 为 U01–U27、R01–R10。它使用内存 Storage、Web Locks 和音频替身，是业务逻辑测试，**不启动真实浏览器或模型**。本批在新克隆实跑结果见 [核查报告](handbook-audit.md)。没有额外的 `pnpm test` 05F 脚本，不照搬根目录命令。

## 3. 查看静态原型（同一 05F 目录）

```sh
env -u VITE_05F_SERVER pnpm dev --host 127.0.0.1 --port 5179 --strictPort
```

打开 `http://127.0.0.1:5179/#/fusion/studio`；P02–P05 见 [路由表](architecture.md)。停止用前台 Ctrl-C。静态原型需要 `VITE_05F_SERVER` 不为 `true`；`env -u` 只清除当前进程继承值，Vite `.env*` 同样必须核对，不能在公开日志打印其内容。

需要构建产物时，在没有服务开关的干净环境运行 `pnpm build`，然后 `pnpm preview --host 127.0.0.1 --port 5179 --strictPort`。原型不提供 `/api/05f` 后端。原型 URL 的 hash 在浏览器解析；路径变化不会自动启动服务。P02/P03 保存要求 localhost 安全上下文和 Web Locks，不能用不受支持的浏览器回退成不安全保存。

## 4. 隔离免费 Mock 服务（同一 05F 目录）

```sh
pnpm build:service
mock_data_dir="$(mktemp -d "${TMPDIR:-/tmp}/yunbi-mock.XXXXXX")"
env -u APIMART_API_KEY -u DEEPSEEK_API_KEY -u TRUSTED_PROXY -u TRUSTED_PROXY_HOPS \
  NODE_ENV=development ENABLE_PAID_PROVIDERS=false MOCK_PROVIDERS=true \
  DAILY_PROVIDER_BUDGET_MICRO_USD=0 USER_DAILY_BUDGET_MICRO_USD=0 \
  MONTHLY_PROVIDER_BUDGET_MICRO_USD=0 USER_MONTHLY_BUDGET_MICRO_USD=0 \
  LIFETIME_PROVIDER_BUDGET_MICRO_USD=0 USER_LIFETIME_BUDGET_MICRO_USD=0 \
  DATA_DIR="$mock_data_dir" PORT=8787 PUBLIC_ORIGIN=http://127.0.0.1:8787 \
  pnpm serve:service
```

打开 `http://127.0.0.1:8787/#/fusion/studio`。绑定仅 `127.0.0.1`，不要改为公网监听或代理发布。默认预算全设 0，接口可加载，需供应商预留的生成会被预算拒绝；这是安全检查，不是成功生成演示。P05 `#/fusion/account/plan` 的“试用（免费 Mock）”在浏览器执行，不需要服务器提权。成功任务、收费预留与恢复测试由现有服务测试使用纯合成额度和注入供应商完成，不要求填 Key 或真实充值。

`build:service` 会覆盖本克隆 `dist`，之后查看静态模式须重新 `pnpm build`；`VITE_05F_SERVER` 是构建开关，不能靠访问不同路由切换构建模式。服务端 `MOCK_PROVIDERS` 则是运行期开关。两者独立。停止前台服务后保留合成目录用于排障；不要复制真实用户数据库来“验证”。

## 5. 旧 D 根项目

另一个终端回到仓库根目录，`pnpm install --frozen-lockfile --ignore-scripts`，依次 `pnpm test`、`pnpm typecheck`、`pnpm build`。根目录 `pnpm dev --host 127.0.0.1 --port 5180 --strictPort` 打开的是旧 D，**不是 05F**。不修改 D，不把它的服务／部署方案移植到 05F。完整测试矩阵及浏览器准备见 [开发与测试](development-and-testing.md)。
