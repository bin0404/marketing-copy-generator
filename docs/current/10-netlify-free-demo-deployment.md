# 云笔工坊AI｜Netlify Free 静态演示上线准备（允许 VPN、零费用）

作者：李斌。关联 Issue #49，源码基线 PR #46 SHA a16d11f91d9073228ec2f10298a560383c4771f3。

**状态：仅已准备候选配置，未创建 Netlify 站点、未取得公开网址。不得把此文档或 Draft PR 标成上线成功。**

## 用户决定与长期费用界限

- 用户放宽了中国大陆无需 VPN 访问的要求，仍要求新增托管费用始终为零，不购买域名、不绑卡、不充值、不自动升级。05F/V15 原有 Google Fonts、Logo/CSS/动效与业务代码不变。
- Netlify 官方 Free 为 $0/month forever、300 credits/月硬限额，无法自动充值。额度用尽时站点暂停，下一账期重置后恢复；并不是不限流量、永不暂停。官方：https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/ 及 https://docs.netlify.com/manage/accounts-and-billing/billing/resume-paused-projects/ 。
- Netlify 支持 GitHub 个人账号的私有仓库与自带 netlify.app 子域名，不需要将 bin0404/marketing-copy-generator 改公开。官方：https://docs.netlify.com/build/git-workflows/overview/ 和 https://docs.netlify.com/manage/domains/domains-fundamentals/understand-domains/ 。
- 目前只有静态浏览器 Demo/免费固定 Mock：演示登录、会员模拟确认、固定文案/配图/方案及本地存储。真实注册、支付、DeepSeek、APIMart 及服务端数据库绝不启动。海外网络/VPN可用性仍需用最终网址实测。

## 仓库中的候选部署配置

- 根目录 netlify.toml：Base=prototypes/05f、Build=pnpm build、Publish=dist、Node=24.22.0、pnpm=10.34.7；VITE_05F_SERVER=false、ENABLE_PAID_PROVIDERS=false、MOCK_PROVIDERS=false。
- 不能选择 root/main（旧D款）、pnpm build:service、Netlify Functions/AI、任何生产 API Key、数据文件、账号或支付服务。仅公开 Vite dist 的约5个静态资产。首次实际 Netlify 构建仍需单独验证包内容，没有拿到线上产物之前不能宣称通过。
- 产品采用浏览器 hash 路由，根路径 / 返回首页。不设置全路径 200 SPA rewrite。Netlify 对不存在的 /api/05f/session、/auth、/payments 等路径应返回 404，必须在真实站点验证；Netlify 404与本机模拟器的405合同可能不同，不能混淆。
- CSP 采用本地 PR #44 已验证的脚本self、connect-src none、Google样式/字体允许及有限的React行内style属性。真正 Netlify 的安全头、HTML缓存、资产immutable和默认404要实测，不能仅凭此配置即称合规。
- GitHub只增加免费静态预检：不发布到Netlify、不写远端生产站点、不连接真实AI；本批仍保持Draft、未经批准不合并现有主链。

## 需要用户通过自己的账号完成的 Netlify 操作（尚未执行）

1. 访问 https://app.netlify.com/ ，用个人账号登录/注册，检查套餐明确为 Credit-based Free $0，不开Personal/Pro、不绑定支付方式或开自动充值。
2. Add new project → Import an existing project → GitHub，授权**仅访问**个人私有仓库 bin0404/marketing-copy-generator。不要把GitHub仓库改为public。
3. 生产分支必须手动选择 **deploy/05f-netlify-free-demo**，不是 main；审阅配置 Base=prototypes/05f、Build command=pnpm build、Publish directory=dist，并核对 VITE_05F_SERVER=false。Netlify会从仓库自动读取根netlify.toml，若页面参数不符则停止。
4. 先查看首次编译日志、确认没有真实密钥/后端/购买提示；新Credit-based项目可能默认Private。如果你确认要让别人看到，再由你将站点可见性改为Public，不允许擅自设置密码收费功能。
5. 取得Netlify真实给出的 *.netlify.app 地址后，检查：首页及 P01–P05、Studio/Plans、登录/选档/免费Mock、本地保存刷新、七条假API路径实际404、响应CSP/缓存、原版字体与浏览器错误。未拿到分配的真实URL不得猜测或伪造。
6. Netlify Usage & billing 定期检查积分消耗。Free套餐生产部署也消耗积分，超额宁可站点暂停也不要升级/买点数。私有仓库分支发生新commit也可能自动再次部署，生产分支限定为上述隔离分支。

## 验收缺口及回滚

目前 Netlify账号授权、域名分配、网站可见性、真实Host/CDN/CSP/HTTP与浏览器访问均**尚未完成**。上线成功必须有实际Netlify域名和第三方可读取的HTTP/浏览器证据。部署失败先保留原Draft/停止公开或回滚到上一个成功部署，不reset、不强推、不合并main、旧PR。用户Mac上私有证据仍不上传GitHub。
允许VPN降低对国内直连节点/ICP备案域名的托管选择要求，不会让境外服务变成由VPN付费，也不保证所有VPN都能访问。
