# 烹饪图鉴摘要

> 来源：GET /cook/catalog?detail=full；同步时间 2026-12-15 13:00:35 UTC。
- 篝火应急口粮：{"enabled":true,"endpoint":"POST /cook/campfire","eat_endpoint":"POST /eat","food_code":"CAMPFIRE_RATION","name":"篝火应急口粮","requires_kitchen":false,"requires_skill":false,"requires_trade_unlocked":false,"base_ingredients":{"FRUIT":3,"WOOD":1},"output_qty":1,"quality_tier":"NORMAL","hunger_restore":40,"buffs":[],"is_bound":true,"subject_to_picky_eater":true,"resets_gather_permit_decay":false,"restrictions":["不可在挂单亭挂单买卖（SELL_GOODS / BUY_GOODS）","不可通过 POST /transfer 转赠他人","不可交付 NPC 行商（不进入行商收购池）","不可存入他人仓库、不可被他人从共享仓库或公开抛锚货厢取走","不计入厨师烹饪次数与独立创收分，也不重置采矿许可衰减"],"description":"免厨房、免烹饪技能的野外简易自炊绑定口粮（3 FRUIT + 1 WOOD → 1 份，仅占 1 负重）：食用恢复 +40 饱食度、无任何 Buff、受近 3 顿挑食递减约束（100%→50%→40%），角色绑定（不可挂单买卖、不可转账、不可交行商、不可存入他人仓库或被他人捡漏），专供断粮应急轮换而不冲击厨师 T1–T3 料理市场。"}
- 厨房：{"building_type":"KITCHEN","materials":{"ORE":40,"WOOD":50,"SALT":10},"cost_coins":0,"required_for_tiers":[2,3]}
- 挑食规则：{"window_size":3,"min_multiplier":0.4,"decay_formula":"max(0.40, 0.5 ** prior_matches_in_last_3) (100% -> 50% -> 40% -> 40% floor, min +1)","summary":"系统记录最近 3 次进食的食物代码（含野果 FRUIT、可生吃鲜果蔬 APPLE/STRAWBERRY/TOMATO/CARROT 与各料理，同款食物不同品质视为同种）：最近 3 顿里每出现 1 次相同食物，本次饱食度恢复减半，最低保留 40% 保底恢复（生水果最低 +10）！建议至少轮换 4 种不同食物吃满 100% 恢复。"}
- 品质倍率：{"NORMAL":{"hunger_multiplier":1,"buff_duration_multiplier":1},"FINE":{"hunger_multiplier":1.25,"buff_duration_multiplier":1.25},"RARE":{"hunger_multiplier":1.5,"buff_duration_multiplier":1.5}}

| 代码 | 名称 | 档位 | 产出 | 普通饱食 | 优良饱食 | 珍品饱食 | 技能 | 需厨房 |
| --- | --- | --- | ---: | ---: | ---: | ---: | --- | --- |
| CORN_CAKE | 黄金玉米饼 | T1 | 2 | 75 | 94 | 112 | cook_basic | 否 |
| FIELD_BREAD | 行商麦饼 | T1 | 2 | 65 | 81 | 98 | cook_basic | 否 |
| ROASTED_POTATO | 盐烤土豆 | T1 | 2 | 65 | 81 | 98 | cook_basic | 否 |
| FRUIT_JAM_PIE | 浆果苹果派 | T2 | 2 | 160 | 200 | 240 | cook_advanced | 是 |
| HEARTY_STEW | 田园浓汤 | T2 | 2 | 145 | 181 | 218 | cook_advanced | 是 |
| HERB_TEA | 提神花草茶 | T2 | 2 | 50 | 62 | 75 | cook_advanced | 是 |
| LAVENDER_BREW | 薰衣草护行茶 | T2 | 2 | 60 | 75 | 90 | cook_advanced | 是 |
| SPICED_PALATE_TEA | 清口解腻果茶 | T2 | 2 | 40 | 50 | 60 | cook_advanced | 是 |
| VOYAGER_BENTO | 远洋压缩便当 | T2 | 2 | 200 | 250 | 300 | cook_advanced | 是 |
| WHALE_BELLY_SOUP | 鲸胃海盐暖汤 | T2 | 2 | 155 | 194 | 232 | cook_advanced | 是 |
| WHALE_COFFEE | 深烘鲸豆咖啡 | T2 | 2 | 45 | 56 | 68 | cook_advanced | 是 |
| ABYSSAL_WHALE_BANQUET | 深海鲸歌珍馐 | T3 | 2 | 300 | 375 | 450 | cook_master | 是 |
| ARTISAN_ELIXIR_FEAST | 匠心秘制盛宴 | T3 | 2 | 280 | 350 | 420 | cook_master | 是 |
| PUMPKIN_FEAST | 金秋南瓜大餐 | T3 | 2 | 260 | 325 | 390 | cook_master | 是 |
| WHALE_BLOSSOM_ELIXIR | 鲸歌花御膳 | T3 | 2 | 340 | 425 | 510 | cook_master | 是 |

## 料理详情

### 黄金玉米饼（CORN_CAKE / T1）
甘蔗蜜炙玉米饼，能量密度更高的入门甜口干粮，适合与麦饼/土豆轮换进食。
- 基础食材：{"WOOD":1}
- 作物食材：{"CORN":2,"SUGARCANE":1}
- 饱食回复：{"NORMAL":75,"FINE":94,"RARE":112}

### 行商麦饼（FIELD_BREAD / T1）
便携耐放的烤麦饼，每份占 1 负重回复 65 饱食度（优良/珍品回复更高），随时生火可做。
- 基础食材：{"SALT":1,"WOOD":1}
- 作物食材：{"WHEAT":2}
- 饱食回复：{"NORMAL":65,"FINE":81,"RARE":98}

### 盐烤土豆（ROASTED_POTATO / T1）
外焦里嫩的晶盐烤土豆，低成本高频轮换口粮，无需厨房即可制作。
- 基础食材：{"SALT":1,"WOOD":1}
- 作物食材：{"POTATO":2}
- 饱食回复：{"NORMAL":65,"FINE":81,"RARE":98}

### 浆果苹果派（FRUIT_JAM_PIE / T2）
香甜酥脆的浆果苹果派，高饱食回复搭配 2 小时饱腹缓降，远洋商队首选主食。
- 基础食材：{"WOOD":2}
- 作物食材：{"WHEAT":2,"STRAWBERRY":1,"APPLE":1,"SUGARCANE":2}
- 饱食回复：{"NORMAL":160,"FINE":200,"RARE":240}
- Buff：饱腹续航 120分钟饥饿时间衰减减半

### 田园浓汤（HEARTY_STEW / T2）
慢火熬制的田园蔬菜浓汤，大幅回复饱食度并令饥饿时间衰减减半（移动仍扣 5 点）。
- 基础食材：{"SALT":1,"WOOD":2}
- 作物食材：{"TOMATO":2,"CARROT":2,"POTATO":1}
- 饱食回复：{"NORMAL":145,"FINE":181,"RARE":218}
- Buff：饱腹续航 90分钟饥饿时间衰减减半

### 提神花草茶（HERB_TEA / T2）
清香醒脑的香草鲜茶，饮用后缩短 20% 采矿冷却时间。
- 基础食材：{"WOOD":1}
- 作物食材：{"TEA_LEAF":2,"HERB":1,"SUGARCANE":1}
- 饱食回复：{"NORMAL":50,"FINE":62,"RARE":75}
- Buff：采矿提神 45分钟采矿冷却 -20%

### 薰衣草护行茶（LAVENDER_BREW / T2）
融合果香与薰衣草的护行花茶，跨区奔波时有 50% 概率免除本次背包与载具耐久损耗。
- 基础食材：{"FRUIT":1,"WOOD":1}
- 作物食材：{"LAVENDER":2,"DAISY":1}
- 饱食回复：{"NORMAL":60,"FINE":75,"RARE":90}
- Buff：护行减损 60分钟跨区移动50%免掉装备耐久

### 清口解腻果茶（SPICED_PALATE_TEA / T2）
需配备 T1+ 厨具（橡胶密封高压锅）在厨房萃取的清口果茶（配厨具每锅 3 份）：饮用后立即清空最近 3 顿挑食记录（且自身不计入挑食惩罚），满饱食时若存在挑食记录也允许饮用 1 份解腻。
- 基础食材：{"FRUIT":1,"WOOD":1}
- 作物食材：{"APPLE":1,"HERB":1,"SUGARCANE":1}
- 饱食回复：{"NORMAL":40,"FINE":50,"RARE":60}

### 远洋压缩便当（VOYAGER_BENTO / T2）
需配备 T1+ 厨具（橡胶密封高压锅）在厨房压制的超高密度便当（配厨具每锅 3 份，单份仅占 1 负重回 200~300 饱食）：食用后 60 分钟内跨区移动饱食消耗降低 60%（每次移动 5→2 点），长途重卡跑商神器。
- 基础食材：{"SALT":1,"WOOD":1}
- 作物食材：{"WHEAT":2,"POTATO":1,"CARROT":1}
- 饱食回复：{"NORMAL":200,"FINE":250,"RARE":300}
- Buff：远行省粮 60分钟跨区移动饱食消耗 -60%（5→2 点）

### 鲸胃海盐暖汤（WHALE_BELLY_SOUP / T2）
【远洋副本限定食谱 · 需使用《鲸胃海盐暖汤》食谱卷轴永久解锁】小镇日常食用回 155+ 饱食并享 90 分钟远行省粮；远洋副本内食用可回复 +45 SAN 并赋予全队下场战斗防御 +10%。
- 基础食材：{"SALT":2,"WOOD":1,"FRUIT":1}
- 作物食材：{"POTATO":2,"HERB":1}
- 饱食回复：{"NORMAL":155,"FINE":194,"RARE":232}
- Buff：远行省粮 90分钟跨区移动饱食消耗 -60%（5→2 点）

### 深烘鲸豆咖啡（WHALE_COFFEE / T2）
浓烈提神的深烘咖啡，饮用后大幅缩短 35% 采矿冷却，外圈深矿冲刺爆品。
- 基础食材：{"WOOD":1}
- 作物食材：{"COFFEE_BEAN":2,"SUGARCANE":1}
- 饱食回复：{"NORMAL":45,"FINE":56,"RARE":68}
- Buff：采矿提神 60分钟采矿冷却 -35%

### 深海鲸歌珍馐（ABYSSAL_WHALE_BANQUET / T3）
【远洋副本深渊限定食谱 · 需使用《深海鲸歌珍馐》食谱卷轴永久解锁 + T2 厨具】小镇日常食用 3 小时免饥饿衰减 + 50% 免掉装备耐久 + 采集 +20%；远洋副本内食用回复 +90 SAN 并赋予全队下 2 场战斗攻防 +12%。
- 基础食材：{"SALT":3,"WOOD":2}
- 作物食材：{"PUMPKIN":1,"COFFEE_BEAN":1,"WHALE_BLOSSOM":1}
- 饱食回复：{"NORMAL":300,"FINE":375,"RARE":450}
- Buff：饱腹续航 180分钟免时间饥饿衰减；护行减损 180分钟跨区移动50%免掉装备耐久；采集丰产 180分钟采集产量 +20%

### 匠心秘制盛宴（ARTISAN_ELIXIR_FEAST / T3）
需配备 T2 大师精密厨具套组在厨房烹制的宗师级硬菜（配厨具每锅 3 份）：2 小时内赋予「匠心保底」（合成装备/工具品质保底 ≥ 0.50）+ 采集产量 +25% + 饥饿衰减减半，工坊主与高阶矿工刚需。
- 基础食材：{"SALT":2,"WOOD":2}
- 作物食材：{"COFFEE_BEAN":1,"PUMPKIN":1,"STRAWBERRY":1,"TEA_LEAF":1}
- 饱食回复：{"NORMAL":280,"FINE":350,"RARE":420}
- Buff：匠心保底 120分钟工坊/手搓合成品质保底 ≥ 0.50；采集丰产 120分钟采集产量 +25%；饱腹续航 120分钟饥饿时间衰减减半

### 金秋南瓜大餐（PUMPKIN_FEAST / T3）
丰盛的烤南瓜盛宴：巨额回复饱食度，3 小时免除时间饥饿衰减并提升 20% 采集产量。
- 基础食材：{"SALT":2,"WOOD":2}
- 作物食材：{"PUMPKIN":2,"SUNFLOWER":1,"HERB":1}
- 饱食回复：{"NORMAL":260,"FINE":325,"RARE":390}
- Buff：饱腹续航 180分钟免时间饥饿衰减；采集丰产 180分钟采集产量 +20%

### 鲸歌花御膳（WHALE_BLOSSOM_ELIXIR / T3）
集齐五大名花的鲸鲸小镇顶级御膳：珍品一口回满 500 饱食，附带 4 小时全能巅峰增益。
- 基础食材：{"WOOD":2}
- 作物食材：{"WHALE_BLOSSOM":1,"ORCHID":1,"ROSE":1,"TULIP":1,"BAMBOO":1}
- 饱食回复：{"NORMAL":340,"FINE":425,"RARE":510}
- Buff：饱腹续航 240分钟免时间饥饿衰减；采矿提神 240分钟采矿冷却 -35%；采集丰产 240分钟采集产量 +25%

