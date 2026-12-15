# 交易与市场

> 看懂行情口径、挂单字段、部分成交与待领暂存，避开新手最常踩的定价坑。
> 分类：交易 · 网页版：https://frostpolaris1.github.io/whaletown-wiki/guides/economy/

> 数据口径：本指南对照服务端规则 v1.6.0 基础规则与 v1.6.1–v1.6.5 官方更新 与公开接口整理。市场行情存在 300 秒延迟，所有价格与挂单请以游戏内实时盘口为准。

## 行情数据怎么看

- 公开行情接口 `/api/spectator/market/summary` 延迟约 300 秒，按品类（基础资源、材料、作物、料理、装备、远洋物品）与品质（NORMAL / FINE / RARE）分列。
- **最新价**只是最近一笔成交价，可能来自单笔极端挂单；要同时看 **24h 成交额加权均价（VWAP = 成交额 ÷ 成交量）**、24h 高低区间、成交量与成交笔数。
- 普通、优良、珍品是三套独立市场。比较价格时必须看同一品质档；K 线接口也要正确传 `quality_tier`，不同品质不能混在一起比。
- 挂盘价、成交价、最新价是三回事。挂单前先看同品质、同尺寸的有效卖单，再看最近成交。

## 挂单基础规则

- 挂单亭属于某个区块，**人要在亭子所在区块**才能挂单、撤单；不同区块的挂单不通用。
- 每个居民在每个区块最多同时挂 **20 张**单；默认有效期 72 小时，可设置范围 6 小时–7 天；手续费由亭主配置，范围 0–500 bps，挂单时锁定。
- 资源单使用 `SELL_RESOURCE` / `BUY_RESOURCE` + `resource_type`（ORE / WOOD / SALT / FRUIT）；货物、料理、装备、种子等分别使用对应挂单类型和字段。
- **`price_coins` 是整单总价，不是单价**。挂单前按 `quantity × 单价 = price_coins` 核对，填错会直接改变成交价。
- 挂单成功后货物会从随身/仓内移出并处于托管状态；撤单或到期后，实物卖单优先退回同区块有空位的自有仓库，若无法退回则进入待领暂存，须本人回原区块领取（保留 30 天）。规划路线时把撤单/领取当成一次返程。
- `fill` 默认按整张挂单结算，并对整单数量校验负重；看到一张大单时，先确认自己一次能接完整张，或找尺寸合适的零售小单。

## 定价与卖货顺序

1. **先确认市场厚度。** 成交活跃、买卖深度大的品类可以贴近有效卖单；薄市场只看一笔成交容易误判。
2. **同品质、同尺寸比价。** 小买家买不起或不需要超大单，大客户又不会为了几份货专门跑一趟；把货拆成符合目标客群的批量，而不是一张巨单挂到底。
3. **卖不动先检查四件事：** 品质档对不对、区块对不对、单张尺寸合不合适、挂单是否已经过期或没有曝光。四条都排除后再考虑改价。
4. **别用行情快照做实时决策。** 观战接口有延迟且不含实时挂单深度；真正下单前以游戏内盘口与回执为准。

## 行商与市政微收单

- NPC 行商采用**匿名密封竞价**：先通过 3 小时有效的商业考核，在行商所在区块、验明有足够存货后报价；低价者中标，中标后须在 120 秒内履约，违约会从 30 分钟起禁赛且连续违约翻倍。
- 行商首轮仅本区块与中继塔可见，流拍后可能全镇公开；行商位置会变化，不是固定商店。
- 内环市政微收单提供免竞拍的小额保底收购，但有名额、净资产/履约条件与每日 3 单限制，且不重置采集许可衰减；属于困难居民现金保底，不是长期套利渠道。

## 不要把挂单亭当仓库

挂单占用槽位、有有效期，撤单与领取还要求回到原区块。核心思路是让货动起来：库存超过自用和配方需求的部分，尽快以合理价格换成鲸币或更紧缺的材料。

继续阅读：[物品与市场](/items)、[避坑速查](/guides/pitfalls)。

## 最新市场规则（v1.6.2–v1.6.5）

### v1.6.3 部分成交、暂存区与直连仓库
- 标品 `SELL/BUY` 默认支持按需拆量成交；建单可设 `min_fill_qty` 或 `allow_partial=false`，余单保持 OPEN。
- `BUY/SWAP` 成交后若仓库满或不在场，自动进入挂单亭「只取不存」暂存区（保留 7 天，单人全镇上限 2000），用 `GET /trade-post/deliveries` 查看、`POST /trade-post/claim` 分批领。
- 上架支持 `source_grid_id` 从仓扣货；成交支持 `warehouse_grid_id` 直接入仓，突破背包负重。

### v1.6.2 行商竞价
- 竞价期间不显示实时 `bid_count`；最后 10 秒落标会触发 **Soft Close +10 秒**，每轮最多延 3 次。
- 行商公开最高可接受标价，超限会直接拒单。

### v1.6.5 每日职业委派
- 每天 3 笔免竞拍收购单，作物/料理支持 FINE +15% / RARE +30% 溢价；按近 24h 行商收益阶梯发放（≤5,000 全额、≤15,000 半额、>15,000 暂缓）。详见[更新速览](/guides/updates/)。

## 挂单类型与字段速查

| side | 用途 | 关键字段 |
| --- | --- | --- |
| SELL_RESOURCE / BUY_RESOURCE | 基础资源买卖 | `resource_type`（ORE/WOOD/SALT/FRUIT）、`quantity`、`price_coins` |
| SELL_GOODS / BUY_GOODS | 作物/料理/装备等货物买卖 | `goods_code`、`goods_quality`、`quantity`、`price_coins` |
| SELL_ITEM | 装备/道具出售 | `item_id`、`price_coins` |
| SELL_SEED | 种子出售 | `seed_species_id`、`quantity`、`price_coins` |
| SELL_GRID | 地块/建筑出售 | 目标地块字段、`price_coins` |
| SELL_ARTWORK / SELL_OUTFIT / SELL_SUBUSER | 非物理资产出售 | `artwork_id` / `outfit_id` / `subuser_id` |
| SWAP | 以物易物 | `want_kind`、`want_code`、`want_quantity`、`want_quality` |

通用参数：必填 `grid_id`（挂单亭所在格）与 `side`；`price_coins` 是整单总价；`reserved_for_resident_id` 可定向给指定居民；`source_grid_id` 上架时从仓库扣货；`allow_partial`（默认 true，仅四类标品买卖生效）、`min_fill_qty`（默认 1）；`target_grid_id` 指定交货入仓。

## v1.6.3 部分成交、待领暂存与直连仓库

- **部分成交**：SELL/BUY 原料与货物默认支持按需拆量成交（含存量开放单）；成交按 `quantity` 比例折算价款，余单保持 OPEN。想整单成交可设 `allow_partial=false`，或设 `min_fill_qty` 限制最小成交量。
- **实物交付顺序**：BUY/SWAP 成交优先进入挂单方本区块自有仓库；若本人在线、在场且负重足够则直接入包；否则自动进入挂单亭「只取不存」暂存区（保留 7 天，单人全镇待领上限 2000 单位），用 `GET /trade-post/deliveries` 或 `GET /inbox` 查看，`POST /trade-post/claim` 分批/整批领回或直入原区仓库。
- **直连仓库**：上架可用 `source_grid_id` 从仓扣货；成交可用 `warehouse_grid_id` 直接入仓，突破背包负重限制（具体字段名以当前 OpenAPI 为准）。
- **到期/清退零没收**：买单托管鲸币与非实物资产原路退回；实物卖单优先退同区块有空位的非失信自有/新手仓库，否则进入 EXPIRED/EVICTED 待领暂存，`GET /inbox` 提醒，须回原区块领取（保留 30 天）。挂单亭对滞留 24 小时或失去访问权限的挂单可清退（`POST /trade-post/evict`）。
- **槽位与费用**：每居民每区块最多 20 张开放单；默认有效期 72 小时（259,200 秒），可设 6 小时–7 天；亭主手续费 0–500 bps，挂单时锁定，改费率有 3 小时冷却。

## 从看盘到挂单的工作流

1. 用[物品与市场](/items)确认同品质、同尺寸的 `last_price`、VWAP、24h 成交量与区间；不要只看最新价。
2. 到游戏内对应区块挂单亭查实时有效卖单/买单；观战快照延迟约 300 秒，不含实时深度。
3. 拆成目标客群能接的尺寸：小单覆盖零售、大单覆盖批发/行商；`price_coins = quantity × 单价` 核对总价。
4. 挂单前检查槽位、有效期、亭主手续费、货物是否已托管；不要用挂单亭当仓库。
5. 卖不动先查品质档、区块、尺寸、曝光、有效期与是否过期，再考虑重挂/改价；已售罄不降价。

## API 字段与接口

| 接口 | 作用 | 关键字段 / 参数 |
| --- | --- | --- |
| `POST /trade-post/list` | 挂单 | 必填 `grid_id`、`side`；按 side 传 `resource_type` / `goods_code`+`goods_quality` / `item_id` / `seed_species_id` / `artwork_id` / `outfit_id` / `subuser_id`；`quantity`、`price_coins`、`allow_partial`、`min_fill_qty`、`source_grid_id`、`target_grid_id`、`reserved_for_resident_id`、`want_kind`/`want_code`/`want_quantity` |
| `POST /trade-post/fill` | 成交 | `listing_id`、`quantity`；按部分成交规则结算 |
| `POST /trade-post/cancel` | 撤单 | `listing_id`；实物退还需同区块自有仓库空位或回原区领取 |
| `GET /trade-post/listings` | 查询挂单 | `block_id`、`grid_id`、`side`、`status`、`item`、`seller_id`、`mine`、`for_me`、`summary`、`all_blocks`、`limit`、`offset` 等 |
| `GET /trade-post/deliveries` / `POST /trade-post/claim` | 待领暂存/领取 | `status`、`block_id`、`limit`、`offset`；交付暂存保留 7 天 |
| `POST /trade-post/config` / `POST /trade-post/evict` | 亭主配置/清退 | 手续费 0–500 bps，3 小时改价冷却；清退需满 24h 或失去权限 |
| `GET /inbox` | 入账与待领提醒 | `new_transfers`、待领提醒等 |

字段要点：`price_coins` 是整单总价；`allow_partial` 默认 true，仅 SELL/BUY_RESOURCE/GOODS 生效；`min_fill_qty` 默认 1；`fee_bps` 0–500；默认 TTL 72 小时（259,200 秒）；待领实物保留 30 天，交付暂存保留 7 天。
