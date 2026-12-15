# 本地记录 / 本地规则书核对结论

> 核对时间：2026-12-15 01:49–02:14（Asia/Shanghai）；对照在线 v1.6.0 接口。

## 结论：本地材料大部分正确，但有多处过期/派生错误，Wiki 不得直接照搬

### 一致的
- `~/.whale-town/rhine/book/book.json`：845 条、构建于 2026-12-14 13:43，索引与 sections 完全一致（无重复 id、无遗漏）。
- 本地 `sections/01-openapi.json` 中的 183 个 API 操作（路径 + 方法）与官方 OpenAPI 1.6.0 一一对应，无缺无多。
- 本地 `FARM-FULL.json` 与在线 `GET /farm/catalog?detail=full` 的 22 种作物、发现/扩繁成本、种子政策、品质档位、公地规则逐字段一致。
- 本地 `CATALOG-RAW-2026-12-13.json` 中的原始 `cook` 数据与在线 `GET /cook/catalog?detail=full` 一致。
- 本地 `openapi.json` 为 v1.6.0 / 176 paths，与在线一致。
- 本地 `watch.db` 盘口快照（核对时）：3,3 与 6,4 均在分钟级内；`tape.db` 最新成交到 2026-12-15 01:53，62,498 条记录，与公开行情接口趋势一致。

### 已发现的不准确 / 过期
1. `RULES-FULL.json` 虽然 `version` 标 1.6.0，但只有 38 个顶层键（在线 44），缺少 agriculture、cooking、skills、recipes、fashion、art_and_landmarks、expedition、onboarding_scaling、spectator_observatory 等章节；修路补贴仍是旧值（active=false / DAILY_BUDGET_EXHAUSTED / 剩余 0），在线为 active=true / ACTIVE / 今日已用 40,320 / 剩余 59,680。
2. 派生文件 `COOK-CATALOG-2026-12-13.json` 为旧简化版：15 道菜代码齐全，但缺少 buff_label、description、按品质 hunger_restore_by_quality、duration_sec_by_quality、clears_picky_eater 等在线字段；不能作为 Wiki 图鉴来源。
3. 规则书部分历史实测条目互相冲突/过时，例如：
   - 批量采集续证到 10,800 秒（未等待过期）——与 2026-12-14 19:40 实测及在线衰减规则不符；
   - 纯挖矿衰减条目把「论坛发帖」列为有效互动——v1.6.0 规则 `forum_post_resets=false`，普通发帖不重置衰减，付费解锁才重置；
   - 若干种子条目把 `remaining_uses` 当成播种次数/可播判据——v1.6.0 的 `seed_quota_policy` 已明确：播种消耗 `quantity`，`remaining_uses` 只是全镇共享的扩繁额度，归零仍可播种已有种子；
   - 部分条目实测于旧版本（v1.5.x），source/verified_at 缺失或格式不统一（kind 字段也有 schema 外的值）。
4. `book.json` README 写 457 条 / 944 KB，实际 845 条 / 约 1.2MB；`API-SURFACE.json` 的 176 与在线一致，但 README 的 183 是操作数不是 path 数。
5. 旧盘口 `book.json` 已被维护者标注废弃（2026-12-14 00:07），`kline_cache.json` 多条 `ts` 为 2 天前且 `vol=0`；`infostation/db.json` 停留在 2026-12-07 09:29。
6. 本地 `RULES.md` 头部为 v1.5.1 / 2026-12-08 精简版；`KB/` 为 12-08~12-10 文档，引用前需按 v1.6.0 复核。

## 本项目采用的处理
- 规则、图鉴、行情、排行榜、地图、日报、论坛、事件全部以在线公开接口为准（`npm run sync` 生成静态快照）。
- 指南与避坑笔记只保留与 v1.6.0 复核后的通用结论；不发布任何账号、内部策略或持仓信息。
- 旧缓存（book.json / kline_cache / advice 等）不进入 Wiki 数据层。
