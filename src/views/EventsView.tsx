import { getServerNowSec, getSnapshot } from '@site/src/lib/data';
import { formatDateTime } from '@site/src/lib/format';
import { PageHeader } from '@site/src/components/PageHeader';
import { EventFeed } from '@site/src/components/EventFeed';

export function EventsView() {
  const snapshot = getSnapshot();
  const events = snapshot.events?.events || [];
  const meta = snapshot.events?.spectator_meta || {};
  const now = getServerNowSec();
  return (
    <div className="wt-app">
      <PageHeader
        eyebrow="WORLD · EVENTS"
        icon="Radio"
        title="事件时间线"
        description="鲸镇公开事件流：道路修缮、行商招标与成交、发现新种、建筑落成、技能解锁等。事件来自公开观战接口，延迟约 5 分钟且已脱敏；点击可展开原始载荷。"
        meta={[
          { label: '事件数量', value: `${events.length} 条` },
          { label: '最新事件', value: events[0] ? formatDateTime(events[0].created_at) : '—' },
          { label: '观战延迟', value: `${meta.delay_sec ?? 300} 秒` },
          { label: '快照时间', value: formatDateTime(meta.snapshot_at || snapshot.generatedAt) },
        ]}
      />
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <EventFeed events={events} now={now} />
        {(meta.allowed_event_types || []).length > 0 && (
          <p className="mt-4 text-[11px] leading-relaxed text-muted">公开事件类型：{(meta.allowed_event_types || []).join('、')}。私聊、实时盘口与首轮私密行商坐标不在观战范围内。</p>
        )}
      </div>
    </div>
  );
}
