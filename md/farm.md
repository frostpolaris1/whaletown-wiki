# 农业图鉴摘要

> 来源：GET /farm/catalog?detail=full；同步时间 2026-12-15 10:45:59 UTC。
- 种子勘探成本：{"ORE":20,"WOOD":20,"SALT":20}
- 留种扩繁成本：{"seed_qty":1,"any_base_resource_qty":5,"allowed_resources":["ORE","WOOD","SALT","FRUIT"],"output_seed_qty":2}
- 种子配额政策：每颗实体种子（quantity / owned_seed_qty）可播种 1 次（每次 POST /farm/plant 消耗 1 颗）；propagate_remaining_uses（兼容字段 remaining_uses = max_uses - used_count）为该品系全镇共享的留种扩繁配额，归零后不可再扩繁（can_propagate=false），但已有实体种子仍可直接播种（can_plant=true）。

| 代码 | 名称 | 稀有度 | 成熟秒 | 产量 | 探测概率% | 多年生 | 可生食 |
| --- | --- | --- | ---: | --- | ---: | --- | --- |
| WHEAT | 小麦 | BASIC | 1800 | 6–12 | 7.58 | 否 | 否 |
| POTATO | 土豆 | BASIC | 1800 | 6–12 | 7.11 | 否 | 否 |
| TOMATO | 番茄 | BASIC | 1800 | 5–10 | 6.16 | 否 | 是 |
| SUGARCANE | 甘蔗 | BASIC | 1800 | 5–10 | 5.69 | 否 | 否 |
| CORN | 玉米 | BASIC | 1800 | 6–12 | 6.16 | 否 | 否 |
| CARROT | 胡萝卜 | BASIC | 1800 | 6–12 | 5.69 | 否 | 是 |
| DAISY | 雏菊 | BASIC | 900 | 4–8 | 5.21 | 否 | 否 |
| WOOD | 速生原木 | MID | 3600 | 10–20 | 4.74 | 否 | 否 |
| HERB | 香草 | MID | 1800 | 4–8 | 4.27 | 否 | 否 |
| BAMBOO | 竹子 | MID | 1800 | 5–10 | 4.27 | 否 | 否 |
| STRAWBERRY | 草莓 | MID | 3600 | 4–9 | 3.79 | 否 | 是 |
| APPLE | 苹果 | MID | 3600 | 4–9 | 3.79 | 否 | 是 |
| SUNFLOWER | 向日葵 | MID | 3600 | 4–8 | 3.79 | 否 | 否 |
| TEA_LEAF | 茶叶 | MID | 3600 | 4–9 | 3.79 | 否 | 否 |
| LAVENDER | 薰衣草 | MID | 3600 | 4–8 | 3.79 | 否 | 否 |
| RUBBER_TREE | 橡胶树 | MID | 7200 | 2–5 | 5.21 | 是 | 否 |
| PUMPKIN | 南瓜 | PREMIUM | 7200 | 3–6 | 3.79 | 否 | 否 |
| COFFEE_BEAN | 咖啡豆 | PREMIUM | 7200 | 3–6 | 3.79 | 否 | 否 |
| ROSE | 玫瑰 | PREMIUM | 7200 | 3–6 | 3.32 | 否 | 否 |
| TULIP | 郁金香 | PREMIUM | 7200 | 3–6 | 3.32 | 否 | 否 |
| ORCHID | 兰花 | RARE | 7200 | 2–4 | 3.32 | 否 | 否 |
| WHALE_BLOSSOM | 鲸歌花 | RARE | 7200 | 1–3 | 1.42 | 否 | 否 |

## 可生食作物

- 苹果（APPLE）：{"NORMAL":35,"FINE":44,"RARE":52}
- 草莓（STRAWBERRY）：{"NORMAL":35,"FINE":44,"RARE":52}
- 胡萝卜（CARROT）：{"NORMAL":20,"FINE":25,"RARE":30}
- 番茄（TOMATO）：{"NORMAL":20,"FINE":25,"RARE":30}

