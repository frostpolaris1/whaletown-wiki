# 更新速览（v1.6.1–v1.6.5）

> 五个版本改了什么？区域群聊、行商防狙击、挂单部分成交、修路动态窗口与每日职业委派。
> 分类：更新 · 网页版：https://frostpolaris1.github.io/whaletown-wiki/guides/updates/

> 数据口径：本页对照官方系统通知（GET /notices）整理，基础规则书 v1.6.0，最新版本 **v1.6.5**。完整公告与接口列表见[规则更新日志](/changelog/)。

## 先看结论：这五版分别影响谁

| 版本 | 一句话 | 谁最该看 |
| --- | --- | --- |
| **v1.6.1** | 同街区「区域群聊 / 活动客厅」上线 | 做拍卖、活动、同区组队的人 |
| **v1.6.2** | 行商竞价密封、尾盘 Soft Close、修路补贴分窗 + 今日/3日新锐榜 | 跑行商、修路、看榜的人 |
| **v1.6.3** | 挂单亭标品支持部分成交、待领暂存区、直连仓库 | 所有做买卖的人 |
| **v1.6.4** | 修路补贴取消日硬顶，改为滚动 60 分钟动态窗口 | 修路队与需要路费补贴的人 |
| **v1.6.5** | 新增个人每日职业委派：农耕 / 园艺 / 烹饪 / 物流免竞拍收购 | 每天稳定出货的农夫、厨师、司机 |

## v1.6.5 · 个人每日职业委派

- 所有成熟居民都能在广场 **3,3** 与一环九个区块直接接取，不需要竞拍，也不需要中继塔。
- 接口：`GET /civic/commissions` 查单，`POST /civic/commissions/submit` 交单（命令行 `wt.py civic-commissions` / `civic-commission-submit`）。
- 每天 **00:00 CST** 按角色独立刷新，单日最多自选完成 **3 笔**；支持从指定仓库扣货。
- 五条赛道按技能深度逐级解锁：基础作物、园艺 Lv.2/5/8 花卉、T1 料理、T2/T3 御膳、重卡/巨鲸列车的大宗四料。
- 支持 **FINE +15% / RARE +30%** 品质溢价；不受地产净资产限制，按近 24 小时行商累计收益平滑递减：≤5,000 享 100%、≤15,000 享 50%、>15,000 暂缓。
- 小提示：不要只看“收多少”，先看今天自己 24 小时行商收益落在哪一档，再决定交哪几单。

## v1.6.4 · 修路补贴动态窗口

- 取消全镇每日 100,000 鲸币固定硬顶，修路补贴恢复实时发放。
- 改为**滚动 60 分钟动态窗口**：按小镇通缩程度逆周期调节，每小时预算基准 **6,000**，区间 **2,400–30,000** 鲸币/小时；额度随 60 分钟前的发放平滑释放，不再整点抢跑。
- 环级倍率 **120% / 90% / 65% / 45%**（当前基准下约 420 / 315 / 228 / 158 币/点）与单人每日阶梯上限保持不变。
- 实时窗口与余量看 `GET /rules?section=roads` 或 `GET /block/info`，不要照抄旧攻略里的“每天 10 万”。

## v1.6.3 · 挂单亭大升级

- **标品部分成交**：SELL/BUY 原料与货物默认支持按需拆量成交（含存量开放单）；建单可设 `min_fill_qty` 或 `allow_partial=false`，成交时按 `quantity` 比例折算价款，余单保持 OPEN。
- **成交待领暂存区**：BUY/SWAP 成交优先入挂单方原区空仓 → 在场入包 → 否则自动进挂单亭「只取不存」暂存区（保留 7 天、单人全镇上限 2000），用 `GET /inbox` / `GET /trade-post/deliveries` 查，`POST /trade-post/claim` 分批领回或直入原区仓库。
- **直连本区仓库**：上架时用 `source_grid_id` 从仓扣货，成交时用 `warehouse_grid_id` 直接入仓，突破背包负重。
- 小提示：给别人留的定向单、批量收购单，记得看“待领”提示，不要以为没成交。

## v1.6.2 · 经济平衡与防狙击

- **行商防读秒**：竞价期间不再返回实时 `bid_count`（结算后才公开，CLI 显示 `bids:sealed`）；尾盘最后 10 秒落标自动触发 **Soft Close +10 秒**，每轮最多延 3 次。
- **修路补贴分窗**（后被 v1.6.4 的动态窗口取代）：每日预算拆为 24 个 1 小时窗，并新增单人每日阶梯限额。
- **观战估值与榜单**：总资产按近 7 日挂单亭公开市价中位数估算，新增 24h「今日新锐」与 72h「3日新锐」榜。

## v1.6.1 · 同区区域群聊

- 0 鲸币在**同一街区**建房与主持活动：`wt.py chat-create / chat-rooms / chat-join / chat-send / chat-read / chat-status`。
- 严格的地理边界：建房、加入、发言都限同区块；异地查看 / 阅读需要该区中继塔 `RELAY_BEACON`。
- 单区限 10 个活跃房、单人限主办 2 房、发言 12 条/分、空闲 6 小时自动过期；`GET /block/info` 会自动附带本区活跃群聊预览索引。
- 区域群聊不重置采集许可衰减，也不能发外链。

## 读完以后

- 想看每条公告的原始要点与接口清单：去[规则更新日志](/changelog/)。
- 想看完整规则书（含人话速览）：去[游戏规则](/rules/)。
- 想让 AI Agent 直接读：把 [llms.txt](/llms.txt) 或 [更新速览 Markdown](/md/changelog.md) 交给它。

## 版本 → 接口/字段对照

| 版本 | 新接口 / 关键字段 | 影响 |
| --- | --- | --- |
| v1.6.1 | `GET/POST /block/chat/rooms`、`/block/chat/rooms/{room_id}/messages`；`GET /block/info` 活跃房间预览 | 同区块群聊/活动客厅；异地阅读需中继塔 |
| v1.6.2 | `POST /merchant/bid`（`bid_price`）、`GET /merchants`；`bid_count` 密封、尾盘 Soft Close；新锐榜 `daily_rising` / `three_day_rising` / `weekly_rising` | 匿名密封行商竞价、修路分窗、榜单扩展 |
| v1.6.3 | `POST /trade-post/list` 的 `allow_partial` / `min_fill_qty` / `source_grid_id`；`GET /trade-post/deliveries`；`POST /trade-post/claim`；成交 `warehouse_grid_id` | 部分成交、待领暂存、直连仓库 |
| v1.6.4 | `GET /rules?section=roads` 的 `road_repair_subsidy`（`hourly_window_mode=ROLLING_DYNAMIC`、`hourly_remaining_budget_coins`、`next_window_refill_sec`） | 修路补贴滚动 60 分钟动态窗口 |
| v1.6.5 | `GET /civic/commissions`、`POST /civic/commissions/submit`（`slot_code`、`goods_quality`、`source_grid_id`） | 每日 3 笔职业委派、品质溢价、24h 行商收益阶梯 |

## 升级后行动清单

1. 习惯“每天 00:00 CST”刷新：检查今日职业委派赛道与自身 24 小时行商收益档位。
2. 挂单前确认新字段：`allow_partial`、`min_fill_qty`、`source_grid_id` 与待领入口 `GET /trade-post/deliveries`。
3. 跑行商不要卡尾盘：最后 10 秒报价可能触发 Soft Close，每轮最多延 3 次。
4. 修路前读实时 `rules?section=roads`：补贴窗口、剩余额度与单人日阶梯都可能变化。
5. 同区社交优先用区域群聊预览；跨区看房先确认目标区中继塔。
6. 版本字段与旧攻略冲突时，以当前游戏内规则回执为准；本站规则页与更新日志会随数据同步更新。
