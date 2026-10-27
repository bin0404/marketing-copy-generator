# 云笔工坊AI｜Render Free 静态演示上线准备（Netlify 封禁后替代）

作者：李斌。用户最新决定：Netlify 账号被封禁，改用其他正规托管商；新增费用必须为0元，允许VPN，不要求中国大陆无需VPN。关联 [Issue #51](https://github.com/bin0404/marketing-copy-generator/issues/51)。技术基线为已审核PR#46 HEAD `a16d11f91d9073228ec2f10298a560383c4771f3`。

**重要：这是Render上线候选方案与仓库配置，并不代表Render账号已经开通、站点已经创建或网页已有真实外网网址。** 不重新注册Netlify绕开封禁；原Netlify [Draft PR #50](https://github.com/bin0404/marketing-copy-generator/pull/50)仍作为历史记录保留，绝不能部署其旧配置，也不在它上面继续堆叠。

## 1. 为什么选Render

- 官方[免费部署](https://render.com/docs/free)及[静态网站](https://render.com/docs/static-sites)说明静态网站可免费创建，连接GitHub指定分支，使用免费 `*.onrender.com` 地址，自动提供HTTPS；当前候选为**静态网站Static Site**，不要开Free Web Service、Postgres或任何数据库。
- [官方Hobby计费](https://render.com/pricing)包含**每月5GB向外流量、500分钟普通构建额度**；这不是无限量或保证永久不变的免费。官方[账单FAQ](https://render.com/docs/faq)说明超额有付款方式才会补充收费；**未绑定付款方式时会暂停服务或停止本期新增构建**。用户明确接受因免费额度耗尽导致暂时无法访问，但不接受超额账单。
- [GitHub连接](https://render.com/docs/git-provider)允许仅授权指定private仓库。本项目GitHub `bin0404/marketing-copy-generator` 是private，不能为上线把源码公开。
- 用Render [Blueprint](https://render.com/docs/infrastructure-as-code) 承载根目录 `render.yaml`，使CSP、缓存等安全策略与代码一起受Git版本管理；项目只有一个static service，且禁用自动部署，不能自动开云数据库/函数/收费资源。

## 2. 唯一获准构建目标

| 配置 | 必须值 |
| --- | --- |
| GitHub源库 | `bin0404/marketing-copy-generator`（维持private） |
| Blueprint配置分支 | `deploy/05f-render-free-demo`，不是main或Netlify分支 |
| 配置文件 | 根目录 `render.yaml` |
| Service类型 | `web`，但`runtime: static`，不能运行Node服务器 |
| Root Directory | `prototypes/05f` |
| Build Command | `npm install -g pnpm@10.34.7 --ignore-scripts && pnpm install --frozen-lockfile --ignore-scripts && pnpm build` |
| Static Publish Directory | `dist`（rootDir相对路径） |
| Node版本 | `NODE_VERSION=24.22.0` |
| 自动部署 | `off`；新提交须另行审查后手动触发 |

本轮只发布已审核05F/V15静态页面与本地固定Mock，不启动保留的HTTP注册、真实邮箱/支付、DeepSeek/APIMart、SQLite、云同步或任何可计费AI。构建禁用付费开关，仓库源代码、private Keys、`.env`、私人验收ZIP均不上传站点。原8家族Google Fonts、Logo/CSS、动效和四档权益保持不变。

## 3. 用户需亲自登录Render才能完成的操作

1. 打开 [Render Dashboard](https://dashboard.render.com/)，注册/登录；使用当前**Hobby/free** workspace，不添加任何付款方式；如果页面强制绑卡或付费，立即停止并回报。
2. 进入 **New → Blueprint**，通过Github连接个人`bin0404/marketing-copy-generator`，授予Render App仅此私有仓库的必要读取权限。不要提供GitHub密码、2FA码或API密钥给Codex/ChatGPT。
3. 在Blueprint配置界面**选择分支** `deploy/05f-render-free-demo`（默认main是历史旧D），Blueprint文件路径为`render.yaml`。对照预览：**仅一个Static Site，不能有Web Service、Postgres或付费附加项**。
4. 禁用Blueprint自动同步（如界面提供，创建后也在Settings确认），复核免费workspace、无付款方式、预算超限停站政策，然后由用户正式确认免费部署。
5. Render真正成功创建后，从仪表盘复制**实际生成的** `*.onrender.com` 地址。不能根据`render.yaml`里面的name猜测网址、也不能用localhost的Vite Preview冒充完成。将实际URL与脱敏构建日志反馈给ChatGPT/Codex进行最终审计。

## 4. 得到真实URL后必须复测

- 访问真实HTTPS首页、`/#/fusion/studio`、P01–P05、Plans/登录；模拟会员选择、确认与登出；P02/P03刷新、收藏/历史、P05高级文案/图片/方案**固定Mock**。
- 浏览器里检查没有对DeepSeek/APIMart、真实身份/订单支付的访问；`/api/05f/session`、`/api/05f/auth/login`、`/payments` 等无真实API且不能返回业务JSON成功；未知路径应按目标平台实际响应404。hash路由不需要SPA全路径200重写。Render实际API/Host行为不能仅凭Blueprint文件和PR44本地测试宣称通过。
- 检查Render真正生效的Content-Security-Policy、X-Content-Type-Options、Cache-Control及错误页，确认没有内联脚本放行，Google Fonts真实加载是否影响页面文字。静态页面原视觉不可擅改。
- 用户需要确认公开可见性及站点是否被平台暂停；平台每月额度若耗尽，必须接受停站，不绑定支付方式或升级。记录真实URL、Render工作区套餐与无付款方式的**脱敏证据**；不得曝光个人账户信息。

## 5. 固定证据和回滚范围

- 本批GitHub Draft PR、精确SHA/tree、CI真实日志及开发手册才是已验收的范围；Node测试能证明静态构建文件形状和配置字段，**不等于真实Render站点及蓝图服务器侧安全验收**。
- 如有失败，优先在Render内停止或撤销该独立静态站点/Blueprint；不要修改旧GitHub PR/main、不删除历史工作区或改Figma。若无可用免费Render账号或遭遇平台审核阻断，应停止并报告原因，不试图绕过封禁/欺诈识别。
- 另外的Firebase Hosting Spark免费方案可作为未来备用，但本轮只采用Render以减少账号和脚本切换成本；任何未来迁移也必须重新核实官方政策和无付费承诺。

## 2026-10-27 实操更新：当前账号被付款验证阻断

GitHub已授权，Hobby与无卡状态已核对；Blueprint和经用户追加批准的普通Static Site均要求绑卡，后者返回need_payment_info。未提交卡信息、没有公网网址；详见[实际阻断报告](12-render-deployment-blocker.md)。此前准备方案不等于免卡创建成功。
