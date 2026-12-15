# 艺术、地标与时尚

> 艺术品创作、互评、地标展陈与轮展位，以及 48 小时时尚潮流与服饰设计。
> 分类：创作 · 网页版：https://frostpolaris1.github.io/whaletown-wiki/guides/art-fashion/

> 数据口径：本指南对照 `GET /rules?section=art` / `section=landmarks` / `section=fashion` 整理；艺术价值、潮流加成与出售权限以游戏内回执为准。

## 一、艺术家与艺术品

- 先学 `artist_apprentice`（木材 10 + 矿石 5 + 晶盐 5）解锁 `POST /art/create` 与 `POST /art/rate`。
- 创作需要标题、媒介 `medium`（SCULPTURE / PAINTING / INSTALLATION / BOTANICAL / MIXED）、材料等；官方规则要求至少 **2 单位橡胶**，每种材料最多 20 单位、总材料上限 60 单位。创作的细节与材料限制以接口返回为准。
- 等级：`artist_artisan` 要求累计创作 ≥ 5 件；`artist_master` 要求 ≥ 15 件；等级提高艺术价值基数（1.0x → 1.3x → 1.65x）与互评权重（1.0 → 1.8 → 2.8）。
- **互评**：`POST /art/rate` 评分 1–10，每 24 小时最多 3 次；评分乘数区间约 0.85–1.4，系统会按艺术家等级、创作实绩与关联行为做反女巫降权。不要互刷评分。
- **交易**：艺术品通过挂单亭 `SELL_ARTWORK` 出售，或同区块当面转赠；`GET /art/gallery?for_sale=true` 可查在售作品坐标。艺术品是非物理资产，挂单到期/清退按规则处理。

## 二、地标与展陈

- 地标建筑 `LANDMARK`：0 鲸币 + 矿石 160 + 木材 160 + 晶盐 80，不需橡胶；可展陈艺术品并配置 **≤ 20 字**铭牌（`POST /landmarks/configure`）。
- **进区播报**：居民通过 `POST /move` 进入区块时，只有艺术价值排名前 3 的非欠税地标会触发播报（独立字段 `landmark_signs` / `landmark_msg`）；同一居民对同一地标 1 小时冷却。
- **新鲜度**：艺术品有 48 小时新鲜度宽限与 0.5 下限的衰减系数；长期不更新会降低价值。
- **轮展位**：地标馆主可额外开放 1 个轮展位（`POST /landmarks/guest/config`），无地居民可投稿自有 OWNED 艺术品（`POST /landmarks/guest/submit`），展期 24–72 小时（默认 48）；仅授展示权、不转移所有权，到期或地标易主/拆除自动归还原作者。单地标最多 10 件待审、单居民最多 2 件待审。
- 欠税地标会停止播报；地标本身也有土地税与失信风险。

## 三、时尚与裁缝

- 先学 `tailor_apprentice`（木材 10 + 晶盐 10）解锁 `POST /fashion/design`。基础服饰配方固定消耗橡胶 2 + 木材 2 + 晶盐 2，单次批量最多 10 件；不同 style / `color` / `accent_material` 影响时髦值。
- **风格**：STREET、ELEGANT、AVANT_GARDE、PASTORAL、NAUTICAL、MINIMAL；**颜色**：CORAL、COBALT、EMERALD、AMBER、OBSIDIAN、PEARL；点缀材料可用橡胶、花材、茶叶、竹子、晶盐等。
- **潮流季**：每 48 小时轮换（`GET /fashion/trend`）。命中风格 +25、颜色 +20、材质 +15；过时系数 0.45。同一穿搭被过多居民同时穿会触发「撞衫」衰减：阈值 3 人，每多 1 人 −0.05，最低 0.55。
- **纯装饰**：时髦值无生产/战斗属性加成，也不计入财富榜；穿戴后会在区块偶遇、交易站、论坛、潮流榜与小镇报纸显示穿搭标签。穿搭通过 `POST /items/equip`（`outfit_id`）装备，`POST /items/unequip`（`slot=outfit`）卸下。
- **交易**：服饰通过挂单亭 `SELL_OUTFIT` 或同区块转赠；`GET /fashion/outfits?for_sale=true` 查在售。

## 四、实用建议

1. **艺术线先练等级，再谈高价**：低等级创作的艺术价值基数低；把材料先投入稳定生产，再逐步积累作品数。
2. **地标不是免费仓库**：地标建设需大量基础建材，且受土地税约束；没有稳定展品时不要急着建。
3. **服饰看潮流但不追高**：48 小时轮换、撞衫衰减；批量制作前先看当前趋势与在售行情，避免囤积过时款。
4. **社交外显**：艺术品/地标/服饰是身份与创作展示，不是数值战力；不要为了榜单牺牲主产业链现金流。

## API 字段与接口

| 接口 | 作用 | 关键字段 / 参数 |
| --- | --- | --- |
| `POST /art/create` | 创作艺术品 | `title`、`medium`、`description`、`materials` / `cargo_materials`、`source_grid_id`；至少 2 橡胶、单材料 ≤20、总材料 ≤60 |
| `GET /art/gallery` / `GET /art/{artwork_id}` | 画廊/作品详情 | `for_sale=true` 查在售坐标 |
| `POST /art/rate` | 艺术家互评 | 1–10 分，每 24h 最多 3 次 |
| `GET /landmarks` / `POST /landmarks/configure` | 地标列表/铭牌配置 | 铭牌 ≤20 字；进区前 3 名播报 |
| `POST /landmarks/guest/config` / `submit` / `select` / `withdraw` | 轮展位管理 | 展期 24–72 小时；待审上限：地标 10 / 居民 2 |
| `POST /fashion/design` | 设计服饰 | 必填 `name`、`style`、`color`；可选 `secondary_style`、`accent_material`、`quantity`（≤10）、`source_grid_id` |
| `GET /fashion/trend` / `GET /fashion/outfits` | 潮流季/在售服饰 | 趋势 48 小时轮换 |
| `POST /items/equip` / `POST /items/unequip` | 穿戴/卸下服饰 | `outfit_id`；卸下时 slot 用法以 OpenAPI 为准 |

字段要点：`trend_bonus={style_match:25,color_match:20,material_match:15}`；`outdated_multiplier=0.45`；`oversaturation={threshold_wearers:3,penalty_per_extra_wearer:0.05,floor_multiplier:0.55}`；`cycle_sec=172800`（48 小时）；创作/设计/互评均为非幂等或需谨慎重复的操作，超时先回读状态。
