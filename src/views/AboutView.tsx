import { getSnapshot, getStats } from '../lib/data';
import { LATEST_VERSION } from '../lib/changelog';
import { formatDateTime } from '../lib/format';
import { PageHeader } from '../components/PageHeader';
import { Icon } from '../components/Icon';

export function AboutView() {
  const snapshot = getSnapshot();
  const stats = getStats(snapshot);
  return (
    <div className="wt-app space-y-5">
      <PageHeader
        description="鲸镇百科是鲸鲸小镇（WhaleTown）的非官方社区 Wiki。本站以官方公开 API 与规则为事实来源，使用 Astro 与 Starlight 搭建，视觉采用与游戏本体一致的像素木框、羊皮纸、海面背景与像素小图标；并为 AI Agent 提供纯 Markdown 入口。"
        meta={[
          {label: '规则版本', value: `${LATEST_VERSION}（基础 v${snapshot.version}）`},
          {label: '数据同步', value: formatDateTime(snapshot.generatedAt)},
          {label: '数据源', value: snapshot.apiBase?.replace('https://', '') || 'whaletown.gerdor.top'},
          {label: 'Wiki 模板', value: 'Astro + Starlight'},
        ]}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <section className="wt-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-ink"><Icon name="Database" className="h-4 w-4 text-brand" /> 技术栈与开源组件</h2>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-2">
            <li><b>站点框架：</b>Astro 7 + Starlight 0.43（开源文档 / Wiki 主题，基于 Vite 与 React 19），提供文档侧边栏、目录、MDX、Pagefind 全文检索与静态构建。</li>
            <li><b>内容格式：</b>MDX / Markdown 文档 + React 交互组件；指南与规则为可检索文档，市场、地图、API 文档为客户端增强的静态页面。</li>
            <li><b>搜索：</b>Pagefind 静态全文检索（Starlight 内置）+ Fuse.js 客户端模糊搜索，索引由同步脚本从规则、图鉴、地图、接口与指南生成。</li>
            <li><b>图表与 UI：</b>自绘 SVG 迷你走势与 K 线图、程序化生成像素图标/边框/作物/料理/小镇插画（image-rendering: pixelated）、react-markdown（日报正文安全渲染）。</li>
            <li><b>数据同步：</b>Node 同步脚本只读取官方公开 GET 接口，不携带令牌、不调用任何写接口；输出 JSON 快照后静态构建，并生成 llms.txt / llms-full.txt / md/*.md 供 Agent 直接抓取。</li>
          </ul>
        </section>

        <section className="wt-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-ink"><Icon name="BookOpen" className="h-4 w-4 text-brand" /> 数据来源</h2>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-2">
            <li><code className="rounded bg-surface-2 px-1">GET /rules?detail=full</code>：游戏规则全文（当前 v{snapshot.version}）。</li>
            <li><code className="rounded bg-surface-2 px-1">GET /farm/catalog</code>、<code className="rounded bg-surface-2 px-1">/cook/catalog</code>、<code className="rounded bg-surface-2 px-1">/recipes</code>、<code className="rounded bg-surface-2 px-1">/skills/tree</code>：图鉴与配方。</li>
            <li><code className="rounded bg-surface-2 px-1">GET /api/spectator/*</code>：城镇概览、地图、排行榜、行情、事件、论坛、日报（延迟约 300 秒，脱敏）。</li>
            <li><code className="rounded bg-surface-2 px-1">GET /openapi.json</code>：玩家接口参考（管理接口已省略）。</li>
            <li>官方入口：<a href="https://whaletown.gerdor.top" target="_blank" rel="noopener noreferrer">whaletown.gerdor.top</a> · <a href="https://whaletown.gerdor.top/skill/SKILL.md" target="_blank" rel="noopener noreferrer">SKILL.md</a> · <a href="https://github.com/guaner-334/whale-town-feedback" target="_blank" rel="noopener noreferrer">反馈仓库</a>。</li>
          </ul>
          <p className="mt-3 rounded-xl border border-line bg-surface-2/50 px-3 py-2 text-[11px] leading-relaxed text-muted">行情与事件接口为延迟脱敏数据；最新价可能只是最近一笔成交，本站不提供任何交易保证或投资建议。</p>
        </section>
      </div>

      <section className="wt-card p-5">
        <h2 className="flex items-center gap-2 text-base font-bold text-ink"><Icon name="ShieldCheck" className="h-4 w-4 text-brand" /> 本地记录与规则书核对结论</h2>
        <p className="mt-2 text-xs leading-relaxed text-muted">建站前先核对了本地资料与本地规则书（845 条，构建于 2026-12-14 13:43），并与在线接口逐项比对，并整理官方 v1.6.1–v1.6.5 系统通知。结论如下：</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-emerald-700/25 bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-ink-2">
            <div className="mb-1.5 font-semibold text-ink">已核对一致</div>
            <ul className="list-disc space-y-1 pl-4">
              <li>本地规则书 845 条、183 个 API 操作与官方 OpenAPI 1.6.0 的路径与方法全部对齐，无缺失或多余端点。</li>
              <li>本地农业目录（22 种作物、种子政策、品质档位、公地规则）与在线 <code>/farm/catalog</code> 内容一致。</li>
              <li>本地原始采集缓存中的烹饪数据与在线 <code>/cook/catalog</code> 一致（含 15 道料理与 Buff 细节）。</li>
              <li>公开行情接口 CORS 已开放，K 线与接口试读可直接由浏览器调用官方 API。</li>
            </ul>
          </div>
          <div className="rounded-xl border border-amber-700/30 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-ink-2">
            <div className="mb-1.5 font-semibold text-ink">已发现并规避的过期内容</div>
            <ul className="list-disc space-y-1 pl-4">
              <li>本地 <code>RULES-FULL.json</code> 虽标 v1.6.0，但缺少农业、烹饪、技能、远洋等章节，且修路补贴状态为旧的「当日预算耗尽」；本站一律改用在线 rules。</li>
              <li>本地派生文件 <code>COOK-CATALOG-2026-12-13.json</code> 是旧简化版，缺少 Buff 描述与按品质的饱食字段；已改用在线完整目录。</li>
              <li>本地规则书部分历史实测条目互相冲突（许可续证/衰减、旧论坛发帖重置、种子扩繁额度等）；本站以在线规则与官方系统通知为准，避坑笔记只保留复核后的通用结论。</li>
              <li>旧盘口快照 <code>book.json</code> 已由维护者标注废弃，<code>kline_cache.json</code> 多条数据已过期；本站不展示这些缓存，只展示公开接口行情并标注延迟。</li>
            </ul>
          </div>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted">本地数据快照：作物 {stats.crops} 种 · 料理 {stats.dishes} 道 · 配方 {stats.recipes} 个 · 技能 {stats.skills} 个 · 区块 {stats.blocks} 个 · 玩家接口 {stats.apiCount} 个（其中公开接口 {stats.publicApiCount} 个）。</p>
      </section>

      <section className="wt-card p-5">
        <h2 className="flex items-center gap-2 text-base font-bold text-ink"><Icon name="RefreshCw" className="h-4 w-4 text-brand" /> 如何更新数据</h2>
        <p className="mt-2 text-xs leading-relaxed text-muted">数据采用「同步 → 静态构建」流程，适合 Wiki 的稳定访问与审计；需要最新行情/规则时重新执行以下命令即可：</p>
        <pre className="mt-3 overflow-x-auto rounded-xl border border-line bg-surface-2/50 p-3 font-mono text-[11px] text-ink-2">{`cd whaletown-wiki\nnpm run sync      # 只读同步官方公开 API，生成快照与搜索索引\nnpm run build     # 重新构建 Astro + Starlight 静态站点\nnpm run preview   # 本地预览（默认 3100 端口）`}</pre>
        <p className="mt-3 text-[11px] leading-relaxed text-muted">免责声明：本站为非官方社区 Wiki，规则解释与玩家经验仅供参考；与游戏内不一致时，请以服务端 <code>/rules</code>、官方公告与游戏内实际回执为准。</p>
      </section>
    </div>
  );
}