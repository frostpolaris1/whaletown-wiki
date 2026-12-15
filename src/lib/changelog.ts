import changelogData from '../data/changelog.json';

export interface RuleNotice {
  notice_id: number;
  version: string;
  category: string;
  title: string;
  summary: string;
  affected_endpoints: string[];
  created_at: number;
}

export interface ChangelogData {
  source: string;
  fetchedAt: string;
  latestVersion: string;
  baseRulesVersion: string;
  notices: RuleNotice[];
}

export const CHANGELOG = changelogData as ChangelogData;
export const LATEST_VERSION = CHANGELOG.latestVersion;
export const LATEST_NOTICE = CHANGELOG.notices[0];
export const RECENT_UPDATES = CHANGELOG.notices.filter((n) => /^v1\.6\.[1-9]/.test(n.version));
export const OLDER_NOTICES = CHANGELOG.notices.filter((n) => !/^v1\.6\.[1-9]/.test(n.version));

export const UPDATE_SUMMARIES: Record<string, { short: string; icon: string; guide: string }> = {
  'v1.6.5': { short: '每日职业委派', icon: 'ticket', guide: '/guides/updates/' },
  'v1.6.4': { short: '修路补贴滚动窗口', icon: 'road', guide: '/guides/travel/' },
  'v1.6.3': { short: '挂单部分成交', icon: 'crate', guide: '/guides/economy/' },
  'v1.6.2': { short: '行商防狙击 & 新榜', icon: 'trophy', guide: '/guides/economy/' },
  'v1.6.1': { short: '同区群聊客厅', icon: 'megaphone', guide: '/guides/gathering/' },
};
