# Issue #62 真实匿名公网验收证据

作者：李斌

[完整报告](../../current/17-sites-anonymous-public-acceptance.md)。主运行15/15通过不包含H01：验收总表15 PASS、4安全头FAIL、3 DEFERRED。主测试、HTML差异和品牌加载终态分别保留脚本/日志/结果，均使用新匿名Chromium且只读取原站，合成输入仅写本地浏览器。

- browser/summary.json：主运行时间、空Cookie/存储上下文、15项结果、网络/异常和固定PNG哈希。
- browser/browser-responses.json：实际响应头白名单。platform验证动态路径被替换为描述符；无查询参数、Cookie、payload。
- browser/asset-comparison.json：4项资源一致，HTML整体不同；html-provenance.json证明原文保留并插入938字节。attempt1保留最初片段计数诊断，不用它判断script数量。
- browser/route-4-online.png：原有短暂骨架；route-4-online-loaded.png：补充加载终态。其余截图及Mock结果均是合成内容；未改变页面样式。
- protected-tree.json：275个非docs文件与PR61一致；local-docs.json为提交前工作目录检查（其commit/tree指基线），最终HEAD以CI检查为准。
- MANIFEST-SHA256.json：除清单自身以外全部证据的大小和SHA-256，避免循环哈希。

未执行/缺口：当前Sites精确版本/部署ID/来源SHA、Safari/Firefox/移动设备/全部网络地区及完整动态视觉、专属托管账单。没有完整公网XSS重跑，前序PR59仅为同产品哈希历史参考。无额外文件必须由用户回传；GitHub日志/Artifacts保留期见工作流，过期后需如实标记不可取。
