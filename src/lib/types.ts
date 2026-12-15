export type AnyRecord = Record<string, any>;

export interface Snapshot {
  generatedAt: string;
  apiBase: string;
  version: string;
  health?: AnyRecord;
  rules: AnyRecord;
  farm: AnyRecord;
  cook: AnyRecord;
  recipes: AnyRecord;
  skills: AnyRecord;
  towns: AnyRecord;
  overview: AnyRecord;
  leaderboards: AnyRecord;
  market: AnyRecord;
  events: AnyRecord;
  forum: AnyRecord;
  newspaper: AnyRecord;
  openapi?: AnyRecord;
  syncWarnings?: string[];
  durationMs?: number;
}

export interface MarketItem {
  item_code: string;
  name: string;
  category: string;
  quality_tier: string;
  last_price: number;
  last_traded_at: number;
  open_24h: number;
  change_24h_pct: number;
  high_24h: number;
  low_24h: number;
  volume_24h: number;
  turnover_24h: number;
  trade_count_24h: number;
  total_trades: number;
  sparkline: number[];
}

export interface ItemGroup {
  code: string;
  name: string;
  category: string;
  qualities: Record<string, MarketItem>;
  qualityOrder: string[];
  totalVolume24h: number;
  totalTurnover24h: number;
  totalTrades24h: number;
  bestLastPrice: number;
  bestChange: number;
}

export interface ApiSchema {
  type?: string;
  note?: string;
  anyOf?: ApiSchema[];
  properties?: Record<string, ApiSchema>;
  required?: string[];
  items?: ApiSchema;
  enum?: unknown[];
  format?: string;
  default?: unknown;
  minimum?: number;
  maximum?: number;
  description?: string;
}

export interface ApiParam {
  name: string;
  in: string;
  required: boolean;
  description: string;
  schema: ApiSchema | null;
}

export interface ApiOperation {
  id: string;
  method: string;
  path: string;
  summary: string;
  description: string;
  tags: string[];
  group: string;
  access: 'public' | 'token';
  auth: boolean;
  params: ApiParam[];
  requestBody: { required: boolean; schema: ApiSchema | null } | null;
  responses: { status: string; description: string }[];
  responseSchema: ApiSchema | null;
}

export interface ApiReference {
  generatedAt: string;
  openapiVersion: string | null;
  totalPaths: number;
  operations: ApiOperation[];
}

export interface GuideMeta {
  slug: string;
  title: string;
  description: string;
  category: string;
  keywords?: string;
  order: number;
  readTime?: string;
}

export interface AuditData {
  generatedAt: string;
  localBook?: {
    path: string;
    builtAt?: string;
    entries?: number;
    apiEntries?: number;
    liveOperationsMatched?: number;
    liveOperationsTotal?: number;
    sections?: number;
  };
  catalogs?: Record<string, any>;
  rulesCache?: Record<string, any>;
  localMarket?: Record<string, any>;
  notes?: string[];
}
