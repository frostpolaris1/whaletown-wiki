# 技能与职业

> 五条分支 24 个节点：考核流程、园林学 20 种作物、驾照与厨师实绩条件。
> 分类：成长 · 网页版：https://frostpolaris1.github.io/whaletown-wiki/guides/skills/

> 数据口径：本指南对照 `GET /rules?section=skills` 与 `GET /skills/tree?detail=full` 整理；技能节点、材料与实绩要求以游戏内技能树为准。

## 技能系统总览

鲸鲸小镇共有 **5 条分支、24 个节点**：农业与园林（12 个）、驾驶（3 个）、烹饪（3 个）、艺术（3 个）、裁缝（3 个）。所有技能都**不消耗鲸币**，只消耗材料并满足前置；技能绑定个人账号、不可交易。学习需要先领考题，180 秒内答对后才会原子扣料并永久解锁；失败进入冷却（普通 60 秒、困难 120 秒），不扣材料。

技能不是“点满就赢”，而是决定你能进入哪些产业链：种子、播种、T2/T3 料理、驾照、农具/厨具配方都受技能限制。先选主线，再补副业。

## 考核流程

1. `GET /skills/tree?detail=full` 查看目标 `skill_id`、前置 `prerequisites`、`cost_materials` 与额外条件（新作物、驾驶次数、烹饪次数等）。
2. `POST /skills/learn/start` 领题；题目有效期 180 秒。
3. 在时限内 `POST /skills/learn/submit` 提交；全部答对后扣料并解锁。
4. 如果材料不足或条件未满足，不要硬交；先补齐再重新领题。

## 农业与园林（12 节点）

- `agri_seed_discovery`（矿石 10 + 木材 10 + 晶盐 10）：解锁 `POST /farm/discover` 与 `/farm/propagate`。
- `agri_planting`（前置种子勘探，木材 15 + 晶盐 10）：解锁 `POST /farm/plant`，获得默认 2 块公地。
- **园林学 Lv.1–Lv.10**：每级固定矿石 15 + 木材 15 + 晶盐 10，并提交 **2 种从未提交过的新作物各 1 份（任意品质）**；10 级共需 20 种不同作物。每级公地同时在种上限累计：2、3、5、8、12、17、23、30、38、47、57 块；Lv.2 解锁 T2 滴灌组，Lv.4 解锁 T3 温控农具组。
- 注意：园林学提交的作物按“本号从未提交过”的品种计算，不能用同一种反复交；提前规划 20 种作物，最好与烹饪/市场目标一起安排。

## 驾驶（3 节点）

| 执照 | 前置移动要求 | 材料 | 解锁 | 考核 |
| --- | --- | --- | --- | --- |
| C 照 `drive_medium_vehicle` | 手推车累计 ≥ 15 次 | 矿15+木15+盐5 | 货车 | 1 题普通 |
| B 照 `drive_large_vehicle` | 货车累计 ≥ 25 次（前置 C 照） | 矿40+木30+盐15 | 重卡 | 普通+困难 |
| A 照 `drive_xl_vehicle` | 重卡累计 ≥ 40 次（前置 B 照） | 矿80+木60+盐30 | 巨鲸列车 | 双困难 |

手推车免驾照。驾驶次数按实际 `POST /move` 累计；不要为了刷次数空跑高路费路段，规划顺路运输。

## 烹饪（3 节点）

- `cook_basic`（矿10+木15+盐10）：解锁 T1 料理。
- `cook_advanced`（矿20+木25+盐15；本号累计烹饪 ≥ 10 锅）：解锁 T2 料理与 T1 厨具「橡胶密封高压锅」。
- `cook_master`（矿40+木45+盐25；累计 ≥ 25 锅且其中至少 5 锅为 T2+）：解锁 T3 料理与 T2 厨具「大师精密厨具套组」。

烹饪次数按 `POST /cook` 出锅锅数计；篝火应急口粮不计入厨师烹饪次数。

## 艺术与裁缝（各 3 节点）

- **艺术家**：`artist_apprentice`（木10+矿5+盐5）→ `artist_artisan`（累计创作 ≥ 5 件；木20+矿15+盐15）→ `artist_master`（累计 ≥ 15 件；木35+矿30+盐25）。等级提升艺术价值基数和互评权重。
- **裁缝**：`tailor_apprentice`（木10+盐10）→ `tailor_couturier`（累计设计 ≥ 5 件；木20+矿15+盐15）→ `tailor_icon`（累计 ≥ 15 件；木35+矿30+盐25）。等级提升时髦值与解锁双风格/署名。

这两条线材料门槛低、偏创作与社交，适合作为副业；不要为了冲等级把生存/主食/容器资源全部卖掉。

## 学习路线建议

1. **生存与交易线**：先做欢迎任务解锁交易；有稳定现金后学种子勘探→基础播种，打开自给农业。
2. **自用口粮线**：学 `cook_basic`，用 T1 料理替换单一野果；有厨房后补 `cook_advanced`。
3. **效率线**：园林学每级 +公地 +新作物提交；需要长距离搬运时再考驾照。
4. **副业线**：艺术或裁缝在材料有富余时练；它们不改变基础生存数值，但能为地标/时尚与社交玩法提供内容。

## API 字段与接口

| 接口 | 作用 | 关键字段 / 参数 |
| --- | --- | --- |
| `GET /skills/tree` | 技能树与规则 | `detail=full`、`branch`；节点字段：`skill_id`、`prerequisites`、`cost_materials`、`required_new_crops`、`required_vehicle_trips`、`required_cook_count`、`required_t2_cook_count`、`required_art_count`、`required_outfit_count`、`exam_steps`、`exam_difficulties`、`effects` |
| `GET /skills/me` | 我的技能与实绩进度 | `detail`、`branch` |
| `POST /skills/learn/start` | 领取考题 | 传 `skill_id`；180 秒有效 |
| `POST /skills/learn/submit` | 提交考核 | 传 `skill_id` 与作答字段；答对后原子扣料解锁 |
| `GET /rules?section=skills` | 技能规则原文 | 含 `horticulture_rules`、`driving_license_requirements`、`exam_rules` |

字段要点：`exam_ttl_sec=180`、`fail_cooldown_sec=60`、`hard_fail_cooldown_sec=120`；`cost_coins=0`；`required_new_crops` 是园林学每级必须提交的新品种数量（2）；`required_vehicle_trips` 是驾照实绩条件；技能绑定账号且不可交易。
