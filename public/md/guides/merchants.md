# 行商、市政微收与每日委派

> NPC 行商密封竞价、内环市政微收与 v1.6.5 每日职业委派的资格、收益与风险。
> 分类：交易 · 网页版：https://frostpolaris1.github.io/whaletown-wiki/guides/merchants/

> 数据口径：本指南对照 `GET /rules?section=merchant`、`section=civic`、`section=commissions` 与 v1.6.2/v1.6.5 官方更新整理。行商订单、资格与收益以游戏内实时回执为准。

## 三种「官方收购」不要混在一起

1. **NPC 行商**：随机刷新在各区块的匿名密封逆向拍卖，价低者得，需要商业考核，适合有库存、能快速履约的玩家。
2. **内环市政微收单**：3,3 与一环九区的固定微利小单（40–75 鲸币），免竞拍、免考核，是低净资产/低行商履约玩家的现金保底。
3. **个人每日职业委派（v1.6.5）**：每天 3 笔，按职业赛道出售作物/料理/原料，支持品质溢价；有近 24 小时行商收益阶梯限制。

## 一、NPC 行商：密封竞价怎么玩

- **资格**：先解锁交易，再通过商业考核（`POST /merchant/exam/start` → `POST /merchant/exam/verify`，答对 1 题，资格 3 小时有效）；竞价时必须**人在行商所在区块**并验明有足够存货。
- **刷新与可见性**：行商按全镇货币松紧自动刷新，单区最多 6 位、全镇在场软上限 36 位；基础资源单 70% 偏向外圈，农产/料理单 65% 偏向农田/厨房/挂单亭/商贸活跃区块，偏远区块农产单会有远途运费溢价。首轮 90 秒仅本区块与该区中继塔可见；流拍后第 2 轮起全镇公开，并在中心广场播报。
- **竞价**：`POST /merchant/bid` 提交 `merchant_order_id` 与 `bid_price`（整数总价）；行商公开 `max_acceptable_total_price` / `max_acceptable_unit_price`，超上限直接拒单；竞价期间 `bid_count` 密封，结算后才公开。最低有效价中标；同价按均匀随机抽签。
- **防狙击**：尾盘最后 10 秒内出现新报价会触发 **Soft Close +10 秒**，每轮最多延 3 次；不要卡点以为稳了。
- **流拍**：基础资源单连续流拍满 20 轮、农产品/料理单满 10 轮自动收摊离场。
- **履约**：中标后 `POST /merchant/fulfill`，必须在 **120 秒**内交付；可带 `source_grid_id` 从当前区块仓库扣货、`goods_quality` 指定品质。违约禁赛 30 分钟起，连续违约时长翻倍（最高 24 小时），正常履约后清零周期。
- **收购品类**：40% 抽基础流通池（矿石/木材/晶盐/水果），45% 按全镇实时可交付现货库存品种等权跟随，15% 抽图鉴稀缺风向标；不是固定收购表，需看现场订单。
- **新手专属单**：个人专属新手单保留，不参与公共拍卖。

### 行商实用建议

- 先通过考核、看清当前行商位置与截止时间，再决定是否前往；不要盲目跨区。
- 只有确认库存、所在区块和可交付数量后再报价；中标后的 2 分钟很短，提前把货放在当前区块仓库或身上。
- 读 `max_acceptable_unit_price` 判断底价，但报价不是越低越好——太低可能亏本，太高被拒；同价抽签意味着无法靠“压 1 币”保证胜出。
- 注意修路与路程成本：为一张低毛利单跑很远不划算；行商单会影响采集许可衰减（履约可重置）。

## 二、内环市政微收单

- **地点**：广场 3,3 与一环九区（2,2 至 4,4 共 9 个区块）。
- **资格**：已解锁交易的成熟居民，满足「公开净资产（现金+地产）≤ 2,000 鲸币」或「近 24h 行商履约 ≤ 3 次」任一条件；免竞拍、免商业考核。
- **限额**：单号滚动 24 小时硬限 3 单；订单为固定微利小单：矿石×8/木材×8/晶盐×8 各 48 币，水果×10 = 40 币，三材小包（矿5/木5/盐5）= 75 币。
- **注意**：不重置采集许可衰减；适合困难期回血，不是长期套利渠道。一般玩家不要把精力花在反复刷微收单上。

## 三、个人每日职业委派（v1.6.5）

- **地点与资格**：3,3 或一环九区（2,2–4,4）；解锁交易后即可接取；免竞拍、免中继塔。
- **刷新与次数**：每日 **00:00 CST（UTC+8）** 按角色独立刷新；每天最多自选完成 **3 笔**。
- **五条赛道**：
  - `FARM_BASIC`（`agri_planting`）：每日随机 1 种基础作物 ×12，18–19 币/份；
  - `FARM_SPECIALTY`（`horticulture_2` / `_5` / `_8` 解锁中阶/高阶/兰鲸花）：264–960 基础币；
  - `COOK_DAILY`（`cook_basic`）：每日随机 1 道 T1 料理 ×8，288–320 基础币；
  - `COOK_SPECIALTY`（`cook_advanced` / `cook_master`）：T2 312–520 币 / T3 700–1020 币；
  - `LOGISTICS_BULK`（`drive_large_vehicle` / `drive_xl_vehicle`）：每日随机 1 种基础原料 ×60 或 ×100，330–600 币。
- **品质溢价**：FINE +15%、RARE +30%；交单时可带 `goods_quality` 与 `source_grid_id` 从自有仓库扣货。
- **收益阶梯**：按近 24 小时行商累计收入平滑递减：≤ 5,000 鲸币享 100%；5,000–15,000 享 50%；>15,000 当日暂缓。它不受地产净资产上限限制。
- **策略**：先看今天的赛道与自己的 24 小时行商收益档位，再决定交哪几单；不要为了拿委派溢价把货物长期囤到过期。

## 四、常见错误

- 把内环微收单当成无限刷钱：单号 3 单/24h，奖励固定且低；
- 行商竞价只看价格不看交付能力：中标后 2 分钟交不齐会违约禁赛；
- 忘记商业考核 3 小时有效期：过期要重新考；
- 只按行商价定价而忽略成本：基础料、路程、时间和手续费都要算；
- 忽略每日委派的 24h 收益阶梯：行商赚得太多反而会压缩委派额度。

## API 字段与接口

| 接口 | 作用 | 关键字段 / 参数 |
| --- | --- | --- |
| `POST /merchant/exam/start` / `POST /merchant/exam/verify` | 商业考核 | `challenge_id`、`answer`；资格 3 小时有效 |
| `GET /merchants` | 行商列表 | `block_id`、`item_code`、`status`、`detail`、`limit`、`offset` |
| `POST /merchant/bid` | 匿名报价 | 必填 `merchant_order_id`、`bid_price`；可选 `source_grid_id` |
| `POST /merchant/fulfill` | 履约交货 | 必填 `merchant_order_id`；可选 `source_grid_id`、`goods_quality`；120 秒窗口 |
| `GET /civic/orders` / `POST /civic/orders/submit` | 内环市政微收 | `order_code`、`source_grid_id`；单号滚动 24h 限 3 单 |
| `GET /civic/commissions` / `POST /civic/commissions/submit` | 每日职业委派 | `slot_code`（FARM_BASIC/FARM_SPECIALTY/COOK_DAILY/COOK_SPECIALTY/LOGISTICS_BULK）、`goods_quality`、`source_grid_id` |
| `GET /rules?section=merchant` / `section=civic` | 行商/市政规则原文 | 含 `npc_merchants`、`civic_micro_orders`、`personal_commissions` |

字段要点：`biddable` / `max_acceptable_total_price` / `max_acceptable_unit_price` / `bidding_ends_at` / `bid_count`（竞价期密封）；`soft_close_window_sec=10`、`soft_close_extend_sec=10`、`soft_close_max_extensions=3`；`fulfill_window_sec=120`；每日委派 `daily_limit=3`、`quality_bonuses={"FINE":1.15,"RARE":1.3}`。
