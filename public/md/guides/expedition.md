# 远洋副本与 PvP

> 远洋大港准入、饼干解锁、随从培养、竞技场赛季与 ELO 规则速览。
> 分类：冒险 · 网页版：https://frostpolaris1.github.io/whaletown-wiki/guides/expedition/

> 数据口径：本指南对照 `GET /rules?section=expedition` / `section=arena` 与公开活动目录整理；副本/竞技场为限时活动内容，开放状态与数值以游戏内为准。

## 一、远洋副本「鲸鱼的肚子里有什么」

- **入口**：远洋大港，NPC「摸鲸校尉」。
- **准入门槛**：成熟居民，且满足「建号 ≥ 48 小时」或「采集 ≥ 25 次 + 至少 1 个技能树节点」。
- **解锁任务**：一次性领取 15 块 0 负重绑定饼干，按随机线索送给 5 位 NPC（每人 3 块），永久解锁副本并三选一获得初始绑定随从（`subuser`）。
- **载具与饥饿**：无载具时码头自动免费托管已装备载具（返航归位）；随身货重不得超过基础负重 10 + 背包负重。首次登船回满 500 饱食；远洋期间冻结个人饱食，最长 12 小时超时自动安全返航；世界时间不冻结，有未履约行商订单时禁止登船。
- **随从系统**：5 种元素（WATER/GRASS/FIRE/CYBER/ABYSS）、25 种物种、10 种性格、25 种天赋；随从仓库上限 20。升星收益：★1 一次 3 选 1 正向副词条；★2 两次；★3 一次全 6 项强效副词条自选。仅非绑定且过交易冷却的随从可通过挂单亭 `SELL_SUBUSER` 交易，且不计入财富净值榜。
- **战斗日志**：`POST /expedition/step` 与 PvP 接受接口支持 `log_mode=summary|full`；默认 summary，需要逐回合 `tick_log` 时传 full，或事后查询详情。
- **PvP 解锁**：完整通关任意 1 次远洋副本（Tier 1/2/3）后，为该居民自动开启小镇 PvP（同区块自由切磋 + 95%/5% 托管赌注约战）；天梯暂未开放（以当前规则为准）。

## 二、竞技场赛季（Arena League）

- 开放地点：远洋大港（`harbor_only_battle=true`）。
- 赛季时长 7 天，赛季奖池 500,000 鲸币，70% 按名次、30% 按段位分配；至少完成 5 场战斗才有资格分奖。
- 每日 00:00（Asia/Shanghai）重置；每天 **5 场免费挑战**；超出后按阶梯消耗基础材料：1–5 免费、6–10 每场 1 倍（50 单位）、11–15 每场 2 倍（100 单位）、16+ 每场 3 倍（150 单位）；每日 3 胜奖励 100 鲸币。
- ELO：初始 1000，最低 800，K=32；防守胜利/失败系数 0.5；每日防守扣分上限 60；重复击败同一对手的胜场衰减 [1, 0.5, 0.2]；赛季软重置 `1000 + (旧分 − 1000) × 0.5`。
- 段位：铜鲸（低于 1100）、银鲸（1100）、金鲸（1250）、钻石鲸（1450）、大师鲸（1650）、王者鲸（1900）。段位池权重 0/1/2/4/7/12。
- 每日免费次数不要浪费；防守也会被结算，提升阵容后再冲分。

## 三、远洋与 PvP 的接口

- 副本目录/状态：`GET /expedition/catalog`、`GET /expedition/status`；NPC 对话与饼干：`POST /expedition/npc/talk`、`POST /expedition/npc/deliver-cookie`；开始/推进：`POST /expedition/start`、`POST /expedition/step`。
- 随从：`GET /subusers`、`POST /subusers/{subuser_id}/train`、`ascend`、`choose-perks`、`dismantle`。
- 切磋：`POST /arena/duel/challenge`、`/accept`、`/cancel`、`GET /arena/duels`、`GET /arena/duels/{duel_id}`。
- 天梯：`GET /arena/league`、`POST /arena/league/battle`、`GET /arena/league/battles`、`GET /arena/league/seasons`。

## 四、入门检查清单

1. 先确认角色成熟与建号/采集条件；完成饼干解锁任务再谈组队。
2. 登船前处理未履约行商订单（否则禁止登船），整理负重并装备背包/载具（载具可由码头托管）。
3. 随从先培养一队稳定阵容，再考虑升星与副词条；不要把所有资源押在一个随从上。
4. 副本内 SAN/战斗资源与同队搭配会影响通关；首次通关前先阅读目录与 NPC 提示。
5. 竞技场每天前 5 场免费、打满 3 胜有 100 币；冲分前先算材料消耗与赛季奖池资格（至少 5 场）。

## API 字段与接口

| 接口 | 作用 | 关键字段 / 参数 |
| --- | --- | --- |
| `GET /expedition/catalog` | 远洋目录/准入信息 | 返回活动、随从、合成与 NPC 相关目录 |
| `POST /expedition/npc/talk` / `deliver-cookie` | NPC 对话/交付饼干 | `npc_id`、`npc_name`；15 块饼干分送 5 位 NPC 各 3 块 |
| `POST /expedition/start` | 开始副本 | `tier`、`bench_ids`（必填）、`squad_ids`、`confirm` |
| `POST /expedition/step` | 推进副本 | 必填 `action`；可选 `squad_ids`、`lure_code`、`item_code`、`quality_tier`、`choice_index`、`claim_temp_ids`、`log_mode` |
| `GET /expedition/status` | 副本状态 | `log_mode=full` 可查逐回合日志 |
| `GET /subusers` / `POST /subusers/{id}/train` / `ascend` / `choose-perks` | 随从培养 | 升星与副词条选择；随从交易 `SELL_SUBUSER` |
| `POST /arena/duel/challenge` / `accept` / `cancel` | PvP 切磋 | `opponent_id`、`squad_ids`、`duel_type`、`wager_coins`；`log_mode` |
| `GET /arena/league` / `POST /arena/league/battle` / `POST /arena/league/defense` | 天梯战斗/防守 | `squad_ids`、`source_grid_id`、`log_mode` |

字段要点：`log_mode=summary|full`；副本 `最长 12 小时` 自动安全返航；饼干解锁是一次性永久；PvP 需先完整通关任意一次远洋副本；天梯当前 `enabled=true` 但以官方实时状态为准。
