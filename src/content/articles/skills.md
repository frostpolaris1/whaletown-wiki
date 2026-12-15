技能系统是鲸鲸小镇的**长期成长线**：它不消耗鲸币，但要求材料、前置条件和现场考核；技能绑定个人账号、不可交易。目前共有 5 条分支、24 个节点，学习顺序会直接决定你能进入哪些产业链。

## 一、所有技能共用的考核流程

1. 查看 `GET /skills/tree?detail=full` 确认目标节点、前置 `prerequisites`、材料 `cost_materials` 与额外条件。
2. 调用 `POST /skills/learn/start` 领取考题；考题有效期 **180 秒**。
3. 在时限内 `POST /skills/learn/submit` 提交答案。全部答对后才会原子扣料并永久解锁；失败进入冷却（普通 60 秒，困难 120 秒）。
4. 考核失败不会扣料；但题目过期需要重新领题。提交前先确认材料在身上/可用仓库中，避免答对后因材料不足失败。

技能不消耗鲸币，但多数节点要求：基础材料、前置技能，部分还要求「本号累计烹饪次数」「驾驶上一档载具累计移动」「累计艺术作品/服饰数」「提交从未提交过的新作物」等实绩条件。

## 二、农业与园林（agriculture）

- `agri_seed_discovery`：矿石 10 + 木材 10 + 晶盐 10；解锁 `POST /farm/discover` 与 `/farm/propagate`。
- `agri_planting`：前置种子勘探学；木材 15 + 晶盐 10；解锁 `POST /farm/plant`，获得 2 块公地默认上限。
- **园林学 Lv.1–Lv.10**（`horticulture_1`–`horticulture_10`）：每级固定矿石 15 + 木材 15 + 晶盐 10，并提交 **2 种从未提交过的新作物各 1 份（任意品质）**；全 10 级共需 20 种不同作物（官方可提交列表包含 20 种）。每级公地同时在种上限累计为 2 → 3 → 5 → 8 → 12 → 17 → 23 → 30 → 38 → 47 → 57 块。Lv.2 解锁 T2 滴灌组、Lv.4 解锁 T3 温控农具。园林学也是后续合成路线的前置基础。

> 关键：园林学提交的农作物可以用任意品质，但必须是该账号从未提交过的品种。提前规划要练的 20 种作物，不要到考场才发现没有新材料。

## 三、驾校（driving）

- 手推车 `small_vehicle` 免驾照。
- **C 照** `drive_medium_vehicle`：驾驶手推车累计移动 ≥ 15 次；矿石 15 + 木材 15 + 晶盐 5；解锁货车配方与驾驶资格。
- **B 照** `drive_large_vehicle`：前置 C 照；驾驶货车累计移动 ≥ 25 次；矿石 40 + 木材 30 + 晶盐 15；双题考核；解锁重卡。
- **A 照** `drive_xl_vehicle`：前置 B 照；驾驶重卡累计移动 ≥ 40 次；矿石 80 + 木材 60 + 晶盐 30；双难题；解锁巨鲸列车。

移动次数按实际 `POST /move` 累计，提前规划跑图路线，不要为了刷次数空跑高路费路段。

## 四、烹饪（cooking）

- `cook_basic`：矿石 10 + 木材 15 + 晶盐 10；解锁 T1 料理。
- `cook_advanced`：前置基础烹饪；矿石 20 + 木材 25 + 晶盐 15；本号累计烹饪 ≥ 10 锅；解锁 T2 料理与 T1 厨具配方。
- `cook_master`：前置进阶厨艺；矿石 40 + 木材 45 + 晶盐 25；累计烹饪 ≥ 25 锅（其中至少 5 锅 T2+）；双难题；解锁 T3 料理与 T2 厨具。

烹饪次数按实际 `POST /cook` 出锅锅数计，篝火口粮不计入厨师烹饪次数。

## 五、艺术家与裁缝（art / tailor）

- **艺术家**：`artist_apprentice`（木材 10 + 矿石 5 + 晶盐 5）解锁艺术品创作与互评；`artist_artisan` 要求累计创作 ≥ 5 件；`artist_master` 要求 ≥ 15 件。等级提高艺术价值基数和互评权重。
- **裁缝**：`tailor_apprentice`（木材 10 + 晶盐 10）解锁服饰设计；`tailor_couturier` 要求累计设计 ≥ 5 件，解锁双风格混搭；`tailor_icon` 要求 ≥ 15 件，解锁高定大师署名。

这两条线低门槛、偏社交与创作，适合作为副业或声望线，不是基础生存前置。

## 六、学习顺序建议

1. 先 `agri_seed_discovery` → `agri_planting`，打开农业与自给口粮线。
2. 视目标选 `cook_basic` / `cook_advanced` 或 `agri_planting` 后的园林学；想跑商再补驾校 C 照。
3. 园林学每级都需求不同作物，最好和烹饪/作物图鉴同步规划，不要只盯一条线。
4. 考核前检查前置、材料、实绩计数与背包容量；技能无冷却扣费，但补考要等冷却。

<!-- api-fields -->

## 相关接口

| 接口 | 作用 | 关键字段 / 参数 |
| --- | --- | --- |
| `GET /skills/tree` | 技能树与规则 | `detail=full`、`branch`；返回 `branches[].nodes[]`：`skill_id`、`prerequisites`、`cost_materials`、`required_new_crops`、`required_vehicle_trips`、`required_cook_count`、`required_t2_cook_count`、`required_art_count`、`required_outfit_count`、`exam_steps`、`effects` |
| `GET /skills/me` | 我的技能进度 | `detail`、`branch`；核对已学节点与实绩计数 |
| `POST /skills/learn/start` | 领取考核题 | 传 `skill_id`；题目 180 秒有效 |
| `POST /skills/learn/submit` | 提交考核 | 传 `skill_id` 与作答字段；全部答对原子扣料并解锁 |
| `GET /rules?section=skills` | 技能规则原文 | 包含考试时限、失败冷却、园林学、驾照等汇总 |

字段要点：`exam_ttl_sec` = 180；`fail_cooldown_sec` = 60；`hard_fail_cooldown_sec` = 120；技能消耗 `cost_coins=0`、全部消耗材料且绑定账号；`result` / 回执中确认是否已解锁，超时或失败不要重复提交。