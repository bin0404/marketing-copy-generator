# Issue #14 阶段 A：V15 最小兼容性修复验收
作者：李斌
日期：2026-10-25

## 结论与范围
阶段 A 的本机类型、构建、免费 Mock、新旧路由与基本静态视觉检查通过。仅导入 V15 11 个新增文件、两个入口的原始路由增量，并将 StudioPage05F 的组件导入从 ./Studio05F 改为 ./Studio05F.tsx。没有进入阶段 B。

基线为 PR #13 的 076cc36c4eb897fc94eaa6709781bfa6eb5636d8；独立分支 fix/05f-v15-stage-a。Draft PR 以 PR #13 的 feat/05f-complete-input-and-plans 为目标分支，使本次代码差异只包含阶段 A。没有覆盖 PR #13、修改 main、部署或合并。

审核依据：[Issue #14 最新独立审核](https://github.com/bin0404/marketing-copy-generator/issues/14#issuecomment-6392686114)。
V15 来源提交为 3fdb1439a6ac3e976c6e07fce182149944d7e990，父提交为 51fcd6dc8cc4b3c3153e061b8dedff8c1f4c8d7f；原始 Make SHA-256 为 dc5bfcce36e2ef4f703ba4a25ea9a15a3c4f31bada959efc5348c6e37cd3b9dd。本次再核对原始 source 的 Git blob，135/135 一致。原始文件未改动。

## 变更文件
相对于 PR #13，共 13 个产品代码文件，另加本报告：
- src/App.tsx：增量导入两个新页面，加入路由分派和标题；plans 原始灰度背景保持 V15 定义。
- src/app/router.ts：增加 studio/plans 路由类型、解析与地址生成。
- src/candidates/c05f/plans/PlansPage05F.tsx
- src/candidates/c05f/plans/PlansWire05F.tsx
- src/candidates/c05f/plans/plans05f.css
- src/candidates/c05f/plans/plans05f.ts
- src/candidates/c05f/studio/PrototypeNav05F.tsx
- src/candidates/c05f/studio/Studio05F.tsx
- src/candidates/c05f/studio/StudioLinks05F.tsx
- src/candidates/c05f/studio/StudioPage05F.tsx：唯一偏离 V15 的一行是明确 .tsx 导入扩展名。
- src/candidates/c05f/studio/StudioParts05F.tsx
- src/candidates/c05f/studio/studio05f.css
- src/candidates/c05f/studio/studio05f.ts

以上路径均相对于 prototypes/05f。11 个新增文件中 10 个与 V15 字节完全一致，第 11 个只有上述导入变动。两个入口的 diff 与 V14→V15 原始增量一致。AccountPage05F、BrandPage05F、LibraryPage05F 既有 .tsx 导入修复保持不变。旧 D 款、原 P01–P05 组件、共享 motion、服务端、数据契约、依赖锁文件和配置均未修改。

## 本机测试
环境：Apple silicon macOS，Node v24.22.0；GitHub 现有 CI 使用 Node 22，结果见 Draft PR Checks。
| 检查 | 结果 |
| --- | --- |
| node node_modules/typescript/bin/tsc --noEmit -p . | 通过，使用原始 tsconfig |
| npm run build | 通过，使用原始 Vite 配置 |
| npm run typecheck:server | 通过 |
| npm run test:server | 39/39 通过，0 失败，免费 Mock |
| node --import ./tests/register.mjs ./tests/regression.mjs | 34 通过、3 既有暂缓、0 失败 |
| npm run build:service -- --outDir .tmp-service | 通过，仅输出目录隔离，业务模式未上线 |
| 七页加载与刷新 | 通过，P03 等待原有模拟加载完成 |
| studio→plans 页面链接、后退、前进 | 通过 |
| Studio 原有模拟生成 | 从生成中到“已生成 8 篇 · 3 张图”；只是计时器演示 |
| Plans 月付→年付 | 本地显示切换可用，未发生支付或权益修改 |
| 七页逐页浏览器异常与资源失败 | 0，逐页记录无截断；控制台 error/warn 为 0 |

3 项暂缓仍为 U07、U11、U26，不算通过，也不因此宣称新页面已经接入正式业务。
首次通过预装 pnpm 启动时，其复制依赖目录检查触发 ERR_PNPM_ABORTED_REMOVE_MODULES_DIR_NO_TTY，尚未进入编译。改用项目原始 npm scripts / 本地 tsc 后通过，未更改检查配置。初次失败日志保留。
构建仍提示单块超过 500 kB；本次不做分包、依赖升级或性能重构。

## 视觉与动效证据
静态截图统一使用 1600 宽视口、1600×1400 捕获区域。独立测试 HTML 固定时间 2026-10-25T04:00:00Z、清理本次 localhost 测试数据、关闭动效和过渡，产品源码未注入这些测试设置。旧页面对照 PR #13；新页面对照原始 V15 的隔离副本，该副本只修 Account/Brand/Library/Studio 四处导入后构建。原始 V15 本身无法在 Mac 构建，不能把修导入后的参考副本称为原样可运行版本。

| 页面 | 对照基线 | 差异像素 |
| --- | --- | ---: |
| P01 #/fusion | PR #13 | 0 |
| P02 #/fusion/analytics | PR #13 | 0 |
| P03 #/fusion/brand | PR #13，等待档案加载完成 | 0 |
| P04 #/fusion/library | PR #13 | 0 |
| P05 #/fusion/account | PR #13 | 0 |
| #/fusion/studio | V15，仅导入消歧 | 0 |
| #/fusion/plans | V15，仅导入消歧 | 0 |

保留 14 张前后原图、7 张差异图和 pixel-results.json。正常页面另录 studio/plans 截图、年付截图、Studio 动效开启下的生成过程 5 帧及状态文本。这是基本渲染和动态流程证据，不是逐帧动画、全浏览器或性能验收。两份新增 CSS 与 V15 原文一致；既有 CSS、Logo、颜色、布局和动画代码未改动。

## 明确留待阶段 B
- 新 Studio/Plans 仍沿用 V15 本地 useState / 计时器演示，未接 PR #13 正式账户、生成任务、额度或会员数据。
- V15 关键词/标签截断、风格替换、补充需求截断等既有问题本轮保留，没有修补控件。
- 免费档营销方案“待定”与已批准正式免费 0 权益的差异保留。
- 不将“已生成”原型提示视为真实生成，不将按钮选中视为开通成功。
- 未使用真实 APIMart、DeepSeek Key，未调用收费 API，未部署。

## 交付证据
本机独立证据目录：../05F-v15-stage-a-evidence（相对于本仓库）。
包含 checks.json、六项检查日志、原始启动异常日志、135 文件校验和导入哈希、路由/刷新/历史导航记录、逐页无截断错误日志、前后截图、像素结果与正常动效序列。早期长时间网络记录存在缓冲截断，仅供辅助；错误结论以 route-errors.json 的七次无截断采集为准。
最终 review.zip 另包含完整差异补丁、提交信息、证据清单与文件 SHA-256。完成后停止，等待 ChatGPT 复核。
