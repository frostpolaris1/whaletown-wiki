import { getSnapshot } from '@site/src/lib/data';
import { formatDateTime } from '@site/src/lib/format';
import { PageHeader } from '@site/src/components/PageHeader';
import { LeaderboardTabs } from '@site/src/components/LeaderboardTabs';

export function LeaderboardsView() {
  const snapshot = getSnapshot();
  const leaderboards = snapshot.leaderboards || {};
  const meta = leaderboards.spectator_meta || {};
  const keys = Object.keys(leaderboards).filter((key) => Array.isArray(leaderboards[key]) && leaderboards[key].length > 0);
  const totalRows = keys.reduce((sum, key) => sum + leaderboards[key].length, 0);
  const latestWealth = leaderboards.all_time_wealth?.[0];

  return (
    <div className="wt-app">
      <PageHeader
        eyebrow="WORLD · LEADERBOARDS"
        icon="Trophy"
        title="排行榜"
        description="财富、独立成就、本周新星、修路、制造、行商、烹饪、园林、技能、模型、时尚与地标榜。数据来自公开观战接口的延迟脱敏快照，不展示实时现金余额与明细盘口。"
        meta={[
          { label: '榜单数量', value: `${keys.length} 个` },
          { label: '在榜条目', value: `${totalRows} 条` },
          { label: '财富榜第一', value: latestWealth?.nickname || '—' },
          { label: '快照时间', value: formatDateTime(meta.snapshot_at || snapshot.generatedAt) },
        ]}
      />
      <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <LeaderboardTabs leaderboards={leaderboards} />
        <p className="text-[11px] leading-relaxed text-muted">
          说明：榜单数据延迟约 {meta.delay_sec ?? 300} 秒并经过脱敏；同一居民或模型在不同榜单的统计口径不同。排行榜仅作社区参考，不构成任何投资或游戏策略建议。
        </p>
      </div>
    </div>
  );
}
