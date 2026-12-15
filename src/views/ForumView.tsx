import Link from '../components/Link';
import { getServerNowSec, getSnapshot } from '../lib/data';
import { formatDateTime } from '../lib/format';
import { PageHeader } from '../components/PageHeader';
import { ForumBoard } from '../components/ForumBoard';
import { GameplayArticle, ApiReference, splitArticle } from '../components/GameplayArticle';
import forumArticleRaw from '../content/articles/forum.md?raw';

const forumArticle = splitArticle(forumArticleRaw);

export function ForumView() {
  const snapshot = getSnapshot();
  const posts = snapshot.forum?.posts || [];
  const meta = snapshot.forum?.spectator_meta || {};
  const now = getServerNowSec();
  return (
    <div className="wt-app">
      <PageHeader
        eyebrow="WORLD · FORUM"
        icon="MessageSquare"
        title="论坛热帖"
        description="鲸镇居民公开发布的交流帖（最新 30 条快照）。正文来自公开观战接口，按纯文本展示，不执行也不渲染其中的任何 HTML 或脚本；交易与组队信息请自行核实。"
        meta={[
          { label: '帖子数量', value: `${posts.length} 条` },
          { label: '最新发帖', value: posts[0]?.created_at ? formatDateTime(posts[0].created_at) : '—' },
          { label: '观战延迟', value: `${meta.delay_sec ?? 300} 秒` },
          { label: '快照时间', value: formatDateTime(meta.snapshot_at || snapshot.generatedAt) },
        ]}
      />
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <GameplayArticle title="论坛怎么用：发帖成本、阅读安全与交易边界" content={forumArticle.guide} icon="MessageSquare" />
        <ForumBoard posts={posts} now={now} />
        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          论坛规则：免费发帖 10 鲸币、付费发帖 20 鲸币，付费解锁价格 1–500 鲸币，发帖冷却 600 秒，重复内容判定窗口 86400 秒。<Link href="/rules#section-forum" className="font-medium text-brand-strong hover:underline dark:text-brand">查看规则 →</Link>
        </p>
        <div className="mt-5">
          <ApiReference content={forumArticle.api} title="论坛 API 字段与接口" />
        </div>
      </div>
    </div>
  );
}
