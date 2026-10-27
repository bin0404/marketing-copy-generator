# Render 免费静态部署实操：付款验证阻断

作者：李斌｜2026-10-27（北京时间）｜关联 Issue #51 / PR #52

## 结论

**未上线，未获得任何 onrender.com 网址，没有实际部署 Commit。** 候选源码是 `a27390abd172562de1d0046cfa088748976bc387`，tree `2828c5c208560c25d0bfc79eb006e85dd0b44e4a`。GitHub授权成功，不是代码或构建错误；Render当前账号在Blueprint与普通Static Site两个入口均要求绑卡验证。用户明确禁止绑卡，即使平台说明仅作1美元临时预授权、不实际收费，也不能提交。

## 实际操作及边界

1. Safari已登录，Render能列出并选择唯一私有仓库 `bin0404/marketing-copy-generator`。
2. 账单页实际显示 Hobby、No card on file、No pending charges、No past invoices；流量0/5GB、构建0/500分钟，初始服务0/25。该账户状态与平台长期政策分开记录，不保证免费计划永久不变。
3. 按已审核部署手册尝试Blueprint以应用全部安全头，出现 Add Card 身份验证弹窗。停止后向用户报告。
4. 用户明确追加批准尝试普通Static Site，继续严格不绑卡。取消弹窗后使用普通表单：名称yunbi-ai-free-mock；分支deploy/05f-render-free-demo；根prototypes/05f；构建命令 `npm install -g pnpm@10.34.7 --ignore-scripts && pnpm install --frozen-lockfile --ignore-scripts && pnpm build`；发布dist。
5. 表单设置NODE_VERSION=24.22.0、SKIP_INSTALL_DEPS=true、VITE_05F_SERVER=false、ENABLE_PAID_PROVIDERS=false、MOCK_PROVIDERS=false、CONTACT_VERIFICATION_REQUIRED=true；Auto-Deploy=Off。没有密钥、数据库、付款或真实AI服务配置。
6. 点击Deploy Static Site后，页面返回 `need_payment_info` 并弹出同样的Add Card / 1美元临时预授权要求。没有填写或提交卡片信息，取消弹窗后停止创建。普通表单不会自动应用render.yaml的headers，本次尚未创建服务，因此安全头也尚未应用。
7. 返回Projects显示默认分组My project / No active services。空分组可能由平台引导流程自动建立，不能将其视作站点或成功部署；本轮未删除该分组。
8. 最后再次检查Billing：Hobby、No card on file、No pending charges、No past invoices，服务、流量及构建用量仍为0。未出现费用；账单页面状态不构成对未来政策或延迟账单的保证。

## 已完成与未执行的验收

| 项目 | 结果 | 证据层级 |
| --- | --- | --- |
| 指定GitHub分支/SHA及私有源码 | 已核对 | CLI及原PR元数据 |
| Render能读取授权仓库 | 已确认 | Safari页面观察；无OAuth凭据归档 |
| Hobby与无卡、无待结费用 | 页面已核对 | 本机页面文字及截图；账单可能有延迟 |
| 配置只读检查 | 3/3 PASS | 本机原始TAP |
| 基线开发者文档检查 | 279/279 PASS | 本机原始JSON，绑定候选SHA/tree |
| Blueprint / 普通Static Site创建 | BLOCKED | 两次绑卡弹窗；普通入口另显示need_payment_info |
| Render构建、域名、公开访问 | 未执行成功 | 无服务、无构建日志、无网址 |
| 七页/登录/会员/登出/固定Mock/本地恢复公网验收 | 未执行 | 没有公网目标，不能用本地或旧CI代替 |
| 真实HTTP404/CSP/缓存/Google Fonts | 未执行 | 没有公网目标 |
| 真实AI、支付、邮箱、数据库 | 未启用 | 未建立服务、未提供凭据 |

历史GitHub CI仅复用PR52的[Render预检](https://github.com/bin0404/marketing-copy-generator/actions/runs/40414601349)、[文档](https://github.com/bin0404/marketing-copy-generator/actions/runs/40414601214)、[根项目](https://github.com/bin0404/marketing-copy-generator/actions/runs/40414601222)。这些成功记录不证明Render实际云端构建、部署和公网安全通过。本轮报告提交后的文档检查另由报告分支CI提供。

## 证据与隐私

[证据清单](../evidence/render-20261027/manifest.json)固定文件大小及SHA-256。截图仅保留未填卡片的弹窗、Hobby与无卡状态、无活动服务页面；不保存Cookie、邮箱、卡号、原始Stripe iframe URL或认证会话。

- [Blueprint绑卡提示](../evidence/render-20261027/blueprint-card-required.png)
- [普通Static Site绑卡提示](../evidence/render-20261027/static-site-card-required.png)
- [Hobby与无卡](../evidence/render-20261027/billing-before.png)
- [操作后无待结费用与无历史账单](../evidence/render-20261027/billing-after-charges.png)
- [无活动服务](../evidence/render-20261027/no-active-services.png)
- [配置原始日志](../evidence/render-20261027/render-config.tap)
- [基线文档原始JSON](../evidence/render-20261027/developer-docs.json)

仅在全新隔离克隆记录本报告与手册状态；不改产品、依赖、render.yaml、main、部署分支或历史PR。报告独立分支 `audit/05f-render-deployment-blocker`，不是新的部署候选。新增提交姓名李斌；本机无配置邮箱，按用户规则仅本次使用bin@localhost占位，不修改历史身份。

## 后续与回退

当前停止线仍有效：不得绑卡、付费、换账号规避审核或启用收费服务。下一步由用户/ChatGPT选择：通过Render官方支持询问是否允许该账户免绑卡验证；或另行批准研究其他不绑卡的正规静态托管平台。没有代用户发送客服消息、开新账号或迁移其他平台。

无需应用回滚：无活动服务、无部署。报告可用后续文档提交纠正，不强推、不删除历史目录，不撤销用户已经完成的GitHub授权。未来若恢复部署，应重新核对候选SHA与免费/无卡状态，再从创建及公网验收继续。

官方[FAQ](https://render.com/docs/faq)说明无支付方式时超额暂停；[免费方案](https://render.com/docs/free)说明静态站可免费。这些一般性说明不能取消当前账号实际出现的身份绑卡要求，更不能保证免卡创建一定成功。
