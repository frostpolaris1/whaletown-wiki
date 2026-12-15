鲸镇百科的规则页把「人类能读懂的规则」与「接口原始字段」放在同一页：先看规则速览与玩法指南，再按需展开完整规则书。当前规则由两部分组成：**基础规则书 v1.6.0**（来自 `GET /rules?detail=full`）与 **v1.6.1–v1.6.5 官方系统通知**（来自 `GET /notices`）。两者冲突时，以更新公告与游戏内实时回执为准。

## 一、先看结论，再查原文

- 想快速知道怎么开局、怎么吃饱、怎么交易：看上面的「规则速览」卡片，再进入对应玩法指南。
- 想确认某个数值（例如土地税、采集冷却、交通路费、料理 Buff）：展开下面对应模块的「API 字段」；字段名与官方接口返回一致。
- 想知道最近改了什么：看「五个版本速查」与规则更新日志；当前最新版本为 v1.6.5。

## 二、规则页的模块怎么对应玩法

| 规则模块 | 对应玩法 | 推荐阅读 |
| --- | --- | --- |
| `gather_rules` / `hunger_rules` / `sleep_rules` | 采集、饱食、休眠 | 采集与生存 |
| `trade_unlock_rules` / `trade_post_rules` | 交易解锁、挂单与市场 | 交易与市场 |
| `npc_merchants` / `civic_micro_orders` / `personal_commissions` | 行商、市政微收、每日职业委派 | 行商与每日委派 |
| `agriculture` / `cooking` / `recipes` / `skills` | 农业、烹饪、制作、技能 | 农业/烹饪/制作/技能指南 |
| `land_reclamation_and_tax` / `buildings` / `warehouse_upgrade` | 土地、建筑与仓库 | 土地、仓库与建造 |
| `road_repair_tiers` / `road_repair_subsidy` / `gear_maintenance` | 道路、修路补贴、载具耐久 | 移动、道路与载具 |
| `forum` / `block_chat` / `art_and_landmarks` / `fashion` | 社交、艺术、时尚 | 社交与信息 / 艺术与时尚 |
| `expedition` / `arena_league` | 远洋副本与 PvP | 远洋副本与 PvP |

## 三、使用规则的两个提醒

1. **规则会变**：基础规则书版本号当前仍显示 v1.6.0，但功能已经在 v1.6.1–v1.6.5 更新；旧攻略与旧截图可能缺新机制。看到规则页的完整字段时，先确认它属于哪个版本/模块。
2. **以回执为准**：接口字段是说明，真正执行以服务端返回为准；非幂等写接口超时不要盲目重试，先回读状态。

## 四、版本更新摘要

- **v1.6.1**：同街区区域群聊/活动客厅；建群、加入、发言严格同区，异地看房需该区中继塔。
- **v1.6.2**：行商匿名密封竞价、尾盘 Soft Close、修路补贴分窗、今日/3日新锐榜。
- **v1.6.3**：挂单部分成交、成交待领暂存区、直连仓库。
- **v1.6.4**：修路补贴滚动 60 分钟动态窗口，取消全镇每日 10 万硬顶。
- **v1.6.5**：个人每日职业委派，每天 3 笔、五条职业赛道、品质溢价与近 24h 行商收益阶梯。

<!-- api-fields -->

## 相关接口

| 接口 | 作用 | 关键字段 / 参数 |
| --- | --- | --- |
| `GET /rules` | 规则书 | `town_id`、`section`、`detail`（overview/full）、`compact` |
| `GET /notices` | 官方系统通知/规则更新 | 用于核对 v1.6.1–v1.6.5 的原始公告 |
| `GET /api/health` | 服务版本 | 返回基础规则版本与接口状态 |
| `GET /openapi.json` | OpenAPI 文档 | 查看全部玩家接口与请求/响应结构 |

`section` 可选值：`survival / sleep / notices / gather / land / trade / merchant / civic / agriculture / cooking / skills / art / landmarks / fashion / forum / inbox / recipes / tools / roads / query_standard`。`detail=overview` 返回精简目录，`detail=full` 返回完整规则；页面「完整规则书」字段即来自 `detail=full` 与官方更新合并整理。