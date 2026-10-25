# Issue #16 阶段 B 复核报告

作者：李斌｜日期：2026-10-25｜状态：提交独立 Draft PR，待 ChatGPT 审核

## 基线与交付边界

- Issue：<https://github.com/bin0404/marketing-copy-generator/issues/16>。
- 精确基线：PR #15 `fe3fb47fb801e80bfb239ae72eee66ae9b65042a`，提交前再次读取 GitHub 确认未变化。
- 分支：`feat/05f-v15-stage-b-service-wiring`；Draft PR base：`fix/05f-v15-stage-a`。
- 只接线 V15 Studio、Plans，复用 PR #13 草稿、预估、会员投影及 PR #10 服务端。没有修改服务端生产 API、账本、供应商、支付、CI、依赖锁文件、旧 D 款或旧 P01–P05 页面源码。
- 本机测试使用现有 `MockProvider`、临时 SQLite、真实 HTTP/任务调度/配额/资产服务；没有真实 DeepSeek/APIMart 调用、真实密钥、支付、部署或合并。Mock 不证明真实模型的内容质量或精确图像尺寸。

## 实际行为

服务模式从空的账户草稿开始，V15 控件订阅同一个 `creationDraft05F`。身份变更立即使原 owner/epoch 失效；草稿、预估、任务、上传和交付结果都有身份边界。子控件按 epoch 重建，未提交的编辑文字也不会沿用至另一账户。

一次起笔先提交文案，只有文案有实际交付且图片数大于零才提交图片。服务端 `completed/partial/failed/canceled/unknown` 决定界面结果；计时动画不决定成功。任务日志保存不可变的原始输入及 job ID，刷新只读原任务，未知状态的显式重试复用原请求与幂等键。连击及离开页面后重返有同账户运行锁；切换身份后的迟到结果不会发布。

图片数 0–9，宽高比和 2K/4K 独立选择；期望像素明确只是元数据。参考图调用既有上传服务，只保存资产 ID，不传本机路径，最多 14 张。文案按平台×版本实际展示，可复制全文；图片来自服务端交付资产 URL。

Plans 从服务端策略目录生成四档价格和额度；当前身份、已用/预占/剩余和重置时间来自服务端。所有购买按钮禁用。年付仅改变价格展示，仍按北京时间自然月发放；访客按北京时间自然日。

## 字段映射与无损约定

| V15 控件 | 唯一草稿字段 | POST jobs 字段/规则 |
| --- | --- | --- |
| 商品名称 name、主题 theme | product、topic | 同名完整字符串 |
| 关键词、标签 | keywords、tags | 完整数组；标签输入明确补 #，不截取长度 |
| 商品事实列表 | facts | 按换行连接；刷新按换行还原，全文不截断 |
| 补充需求 extra | prompt | 独立多行全文；不替换为拼装句子 |
| 目标受众、营销目标 | audience、goal | 目标枚举 ID 明确映射显示名称；自定义值保留 |
| 语气多选、独立写作风格 | tone、writingStyle | 两个独立字段；不删除旧风格来容纳新选择 |
| 字数下限/上限/不限 | minWords、maxWords、unlimitedWords | 空值独立省略；非法编辑留在框内，冲突拒绝提交，不自动清空 |
| 商品规格、卖点、场景 | specification、sellingPoints、campaign | 同名传递 |
| 篇幅文字、内容类型、图像风格 | wordCount、contentKind、imageStyle | 同名传递，不从平台说明擅自覆盖 |
| 语气数值、平台附加要求 | toneTraits、platformRequirements | 完整结构传递，后端契约校验 |
| 图片数、宽高比、分辨率 | imageCount、imageSize、imageResolution | 图片任务 count、size、resolution；copy count 为平台×版本 |
| 期望像素 | imageDimensions | 同名元数据，未承诺精确输出 |
| 上传参考图 | references | referenceIds，服务器核对所有权 |
| 平台及每平台版本 | platforms、versions | 6 个画布渠道 ID 映射中文名称；其他渠道保留；最多8平台、1–5版本 |
| 品牌与风格版本 | brand.brandId/revisionId | brandId/brandRevision；服务端取得该账户版本快照 |
| 参考营销数据开关 | useData | 开启才提交本账户已确认 P02 brief 到 marketing；无摘要阻止提交 |

额外字段收在“完整创作字段与平台附加要求”。可见编辑上限与服务端一致（如单个关键词 1000 字符、列表 100 项、prompt 16000 字符）；超过限制明确拒绝，保留编辑原文及已有选择。存储拒写保留内存，损坏记录保留供恢复，不自动创建可能重复的任务。

## 会员核对

| 档位 | 月/年价格 | 文案 | 图片 | 方案 | 品牌 | 周期 |
| --- | --- | --- | --- | --- | --- | --- |
| 访客 | 免费 | 2 | 0 | 0 | 0 | 北京时间自然日 |
| 注册免费 | 免费 | 30 | 0 | 0 | 1 | 北京时间自然月 |
| 个人专业 | ¥39 / ¥329 | 300 | 25 | 12 | 3 | 北京时间自然月 |
| 商家进阶 | ¥99 / ¥899 | 1000 | 60 | 40 | 10 | 北京时间自然月 |

加载、未连接和读取失败不会显示前一账户权益；免费方案“待定”已移除。原型模式显著标识本地模拟，方案样例不代表已购权益。

## 验证结果及复现

本机 Node 24.22.0，Chrome for Testing 151.0.7922.34（官方 Google Chrome for Testing 下载，归档 MD5 `2032798cd20e97a388def2d7e1cbe1a5`）。既有 CI 使用 Node 22，最终远端结果单独保留于证据包 `ci-checks.json`。

| 检查 | 结果 |
| --- | --- |
| 05F 前端 TypeScript / 服务端 TypeScript | PASS |
| 05F 原型生产构建 / 服务生产构建 | PASS |
| 现有免费服务端 Mock + 新增草稿契约 | 42 PASS，0 FAIL |
| 既有状态与业务回归 | 34 PASS、3 DEFERRED、0 FAIL |
| 根项目旧 D 款 typecheck / tests / build | PASS；14 tests PASS |
| Chrome 真实浏览器服务 E2E | B01–B28 共 28 组 PASS，页面运行错误 0 |
| Chrome 原型路由、刷新、前进后退、模拟生成 | PASS，无服务端请求 |
| Mac 原生 Chrome、Safari | 两者均真实填写多行字段、0图生成、核对真实 job ID 与交付、刷新恢复 |

原有 DEFERRED 仍为 **U07、U11、U26**，未增加、未算作通过。自动化覆盖完整字段入服务端数据库、0/1/9图、13参考图分批2/2/2/2/1、14上限、2K/4K、部分成功、失败、unknown、401/402/429、响应丢失、存储拒写、账户A→访客→B、外账户任务/资产/品牌/营销摘要拒绝、迟到预估、连击/重返、不同版本和其他渠道、降级/额度不足、复制全文、图片资源完成加载、减少动态和900px视口。

运行位置：`prototypes/05f`。不需要任何供应商密钥。

```sh
node node_modules/typescript/bin/tsc --noEmit -p .
npm run typecheck:server
npm run test:server
npm run build
npm run build:service
mkdir -p evidence
node --import ./tests/register.mjs ./tests/regression.mjs
# 外部测试运行环境提供 playwright，不更改产品依赖：
# PLAYWRIGHT_PACKAGE=/absolute/path/playwright/index.mjs
# CHROME_EXECUTABLE=/absolute/path/to/official/chrome
# EVIDENCE_DIR=/absolute/path/to/separate/evidence
node --experimental-strip-types tests/stage-b-e2e.mjs
node --experimental-strip-types tests/stage-b-links.mjs
```

两个 E2E 各自启动 loopback 8797 临时服务，不能并行占用同一端口；结束删除的只有该脚本创建的临时测试数据库。`stage-b-visual.mjs` 使用固定 loopback 端口8800（PR15）及8801（阶段B）比较两个独立静态构建；每个构建根目录放置证据包 test-fixture/visual.html 所示的固定时间包装页，详见脚本开头；浏览器请求外网被拦截，保证同一系统回退字体。完整手动测试日志另有 Chrome/Safari AX 状态和原始截图。Safari 覆盖核心输入/交付/刷新；完整路由及故障矩阵由 Chrome 自动化覆盖，不宣称 Safari 已完整重复全部矩阵。

## 视觉保护与证据解释

独立证据目录：`05F-v15-stage-b-evidence`（与工作树同级）。原图没有加入产品 Git。提交交付包内含 PR15 历史原图、同环境 before/after、粉色差异图、像素统计、源码 SHA256、测试日志及 payload。

固定视口1600×1400、DPR1、固定北京时间2026-10-25 12:00、清空样例存储、关闭动效和 CSS transition/animation/caret，等待字体就绪及页面稳定。完成 Chrome 和与历史基线相同 IAB 的两组复拍。IAB 无损 PNG 为正式数值依据；原生应用截图保留原始 JPEG，不拿压缩图做逐像素判定。

| 页面 | 同环境 PR15 重拍 → 阶段B 差异像素（总2240000） | PR15历史原图 → PR15重拍 |
| --- | ---: | ---: |
| 原P01 | 0 | 0 |
| 原P02 | 0 | 1 |
| 原P03 | 0 | 1 |
| 原P04 | 0 | 130 |
| 原P05 | 0 | 0 |
| V15 Studio 原型 | 2385 | 0 |
| V15 Plans 原型 | 51780 | 1814 |

历史原图与重拍仍有少量栅格/稳定帧差异，未隐藏、未当作零。Chrome 与历史 IAB 的跨浏览器差异较大，因此只比较 Chrome 同环境成对截图，不把跨浏览器像素数量当回归。两组原有五页成对差异均为0。

Studio 原型差异主要为字段上限提示、独立字数留空/不限以及配图示意说明；Plans 差异为免费方案0、品牌额度行、购买禁用、模式说明及必要滚动。不声称新页面整页0差异。服务模式还新增真实余额、规格、校验和结果区，仅对 Studio 的服务容器增加纵向滚动、长文本换行；避免新增结果被原固定高度遮挡。Plans 保持灰度。现有23个视觉/共享动效/旧页相关文件哈希全部与基线相同，原 CSS、Shell、图标及动效概念未重画。

关键截图：`e2e/studio-generating-motion.png`、`studio-partial-motion.png`、`studio-failed-motion.png`、`studio-unknown.png`、`studio-reduced-motion-small.png`、`plans-annual-free.png`；`links/actual-copy-and-image.png` 同时显示10篇文案中知乎第5版及真实Mock图像资产。Mock图片是固定测试图，不代表APIMart真实画质。原型差异和实际服务截图属于不同状态，不能直接相减后要求0。

## 审核重点与限制

1. `shared/service05f.ts`：身份失效通知和异步 hydrate revision；属于共享高风险路径，旧页面静态及原回归均复验。
2. `shared/creationInput05f.ts`：同一草稿新增平台/版本/品牌/开关持久化；构建请求前剥离UI元数据，显式 selection 决定提交参数。
3. `generationService05f.ts`：可选终态返回、上传追加、既有幂等恢复；旧调用保留原默认行为。
4. `studio/studioService05f.ts`：不可变任务日志、账户/epoch、重返运行锁、未知任务仅恢复、部分交付顺序；审核时重点检查重复计量与身份竞争。
5. `studio/Studio05F.tsx`、`StudioParts05F.tsx`：控件到草稿的无损映射、非法数字及待提交输入阻止请求、母稿与原样式保护。
6. `plans/plansService05f.ts`：目录驱动四档、账户隔离、失败清空权益、年付不改变周期。

本阶段未做真实供应商内容质量、真实付费、支付、生产部署、独立ChatGPT审查。未知任务保留原输入并要求显式查询，不自动创建新任务；损坏待确认任务日志保留原文并阻止重复提交。移动窄屏采用既有桌面画布滚动，不进行响应式重设计。新增控件/滚动及必要提示属于视觉复核重点，待 ChatGPT 独立确认。

所有日志使用合成测试字段；证据包排除 Cookie、CSRF、真实账户密码、私有测试数据库、供应商密钥和依赖。中途测试脚本曾因非法幂等测试键、撤销按字符分组、未等实际任务终态而调整断言，最终完整重跑通过；未将这些中间结果计作产品通过证据。

最终提交SHA、Draft PR链接、Git差异行数和远端CI结果在PR及交付包manifest中记录，避免报告自引用SHA。完成后保持Draft并停止施工，不自行批准、合并或部署。
