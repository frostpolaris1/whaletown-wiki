import { getApiReference, getSnapshot } from '@site/src/lib/data';
import { formatDateTime } from '@site/src/lib/format';
import { PageHeader } from '@site/src/components/PageHeader';
import { ApiDocsClient } from '@site/src/components/ApiDocsClient';

export function ApiDocsView() {
  const apiRef = getApiReference();
  const snapshot = getSnapshot();
  const operations = apiRef.operations || [];
  const publicCount = operations.filter((op) => op.access === 'public').length;
  const groupCount = new Set(operations.map((op) => op.group)).size;
  return (
    <div className="wt-app">
      <PageHeader
        eyebrow="DATA · PUBLIC API"
        icon="Code"
        title="公开 API 文档"
        description="鲸鲸小镇玩家接口参考，基于官方公开的 OpenAPI 规范整理（管理接口已省略）。公开 GET 接口可直接在文档中试读；需要登录令牌的接口仅展示参数与响应结构，本站不收集任何账号令牌。"
        meta={[
          { label: '玩家接口', value: `${operations.length} 个` },
          { label: '公开接口', value: `${publicCount} 个` },
          { label: '接口分组', value: `${groupCount} 组` },
          { label: 'OpenAPI 版本', value: `v${apiRef.openapiVersion || snapshot.version}` },
        ]}
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted">
          <span>接口清单生成于 {formatDateTime(apiRef.generatedAt)} · 规范来源 <code className="rounded bg-surface-2 px-1 font-mono text-[10px]">/openapi.json</code></span>
          <span className="ml-auto">管理接口与页面类路由已从 Wiki 中省略；写接口请遵守幂等与限速规则。</span>
        </div>
        <ApiDocsClient operations={operations} />
      </div>
    </div>
  );
}
