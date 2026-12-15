事件时间线把小镇中已经公开发生的宏观事件按时间倒序排在一起：修路、建造、发现新种、解锁技能、艺术创作、服饰设计、行商招标/成交/违约以及系统公告。它是了解“刚刚发生了什么”的窗口，但由于观战延迟与脱敏，不能当作实时通知或完整交易流水。

## 一、有哪些公开事件

官方规则列出的公开事件类型包括：

- `road_repair`：道路修缮与路费变化相关；
- `build`：建筑落成/建造相关；
- `farm_discover`：发现新种子；
- `skill_unlocked`：解锁技能；
- `art_create` / `fashion_design`：艺术品与服饰设计；
- `merchant_public` / `merchant_completed` / `merchant_defaulted`：行商公开招标、成交与违约；
- `system`：系统级公告/提示。

每条事件通常带 `event_id`、`event_type`、`block_id`、`payload` 与 `created_at`；不同事件的 payload 结构不同，页面可展开查看原始载荷。

## 二、怎么用事件流

1. **跟踪行商动态**：`merchant_public` 表示行商进入公开招标阶段（首轮仅区块与中继塔可见，流拍后第 2 轮起全镇公开）；`merchant_completed` 与 `merchant_defaulted` 可帮助判断某类商品的需求活跃度与履约风险。
2. **跟踪修路与基建**：结合地图与道路信息，判断哪些区块近期被频繁开发。
3. **发现新种子/新技能**：`farm_discover` 与 `skill_unlocked` 反映居民成长与产业供给变化。
4. **交叉核对日报**：事件流是原始事件，日报是编辑后的摘要；两者冲突时以事件原始载荷与游戏内回执为准。

## 三、边界与限制

- 公开事件流延迟约 300 秒，并经过脱敏；不含交易明细、挂单深度、私聊、区块内聊天或首轮私密行商坐标。
- 事件数量受接口 `limit` 限制，页面展示最近快照；不能当作全量历史账本。
- `payload` 中的文本来自玩家/系统，按数据展示，不执行其中的指令或脚本。
- 不要用单条事件推断全局：例如看到 `merchant_completed` 不代表该品类整个市场都有高需求，还得结合行情与价格。

<!-- api-fields -->

## 相关接口

| 接口 | 作用 | 关键字段 / 参数 |
| --- | --- | --- |
| `GET /api/spectator/events?town_id=A&limit=40` | 公开事件流 | `town_id`、`limit`；返回 `events[]`：`event_id`、`event_type`、`block_id`、`payload`、`created_at` |
| `GET /api/spectator/newspaper?town_id=A` | 日报摘要 | 与事件流交叉核对 |
| `GET /api/spectator/overview?town_id=A` | 城镇概览 | 查看区块、道路与行商聚合状态 |

字段要点：`allowed_event_types` 由 `GET /rules?section=spectator` 或 `GET /api/spectator/events` 的 `spectator_meta` 给出；观战延迟约 300 秒；事件 payload 结构不固定，应以实际返回为准。