import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: '鲸镇百科',
  tagline: '鲸鲸小镇社区 Wiki · 规则、图鉴、行情与指南',
  favicon: 'img/favicon.svg',
  future: {v4: true},
  url: 'https://frostpolaris1.github.io',
  baseUrl: '/',
  organizationName: 'frostpolaris1',
  projectName: 'frostpolaris1.github.io',
  onBrokenLinks: 'warn',
  i18n: {
    defaultLocale: 'zh-Hans',
    locales: ['zh-Hans'],
  },
  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          breadcrumbs: false,
          showLastUpdateAuthor: false,
          showLastUpdateTime: false,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],
  themeConfig: {
    metadata: [
      {name: 'keywords', content: 'WhaleTown, 鲸鲸小镇, 鲸镇百科, 游戏Wiki, 规则, 行情, 攻略, API'},
      {name: 'description', content: '鲸鲸小镇（WhaleTown）社区 Wiki：规则全文、物品行情、农业与烹饪图鉴、城镇地图、排行榜、公开 API 与生存发展指南。'},
    ],
    colorMode: {
      defaultMode: 'light',
      disableSwitch: true,
      respectPrefersColorScheme: false,
    },
    navbar: {
      title: '鲸镇百科',
      logo: {alt: '鲸镇百科', src: 'img/logo.svg'},
      hideOnScroll: false,
      items: [
        {to: '/rules', label: '规则', position: 'left'},
        {to: '/items', label: '市场', position: 'left'},
        {to: '/map', label: '地图', position: 'left'},
        {to: '/guides', label: '指南', position: 'left'},
        {to: '/api-docs', label: 'API', position: 'left'},
        {to: '/search', label: '🔍 搜索', position: 'right', className: 'navbar-search-link'},
        {href: 'https://whaletown.gerdor.top', label: '观战台 ↗', position: 'right', className: 'navbar-official-link'},
      ],
    },
    footer: {
      style: 'light',
      links: [
        {
          title: '百科',
          items: [
            {label: '游戏规则', to: '/rules'},
            {label: '物品与市场', to: '/items'},
            {label: '农业图鉴', to: '/farm'},
            {label: '烹饪图鉴', to: '/cook'},
            {label: '制作配方', to: '/recipes'},
            {label: '技能树', to: '/skills'},
          ],
        },
        {
          title: '世界',
          items: [
            {label: '城镇地图', to: '/map'},
            {label: '排行榜', to: '/leaderboards'},
            {label: '小镇日报', to: '/newspaper'},
            {label: '事件时间线', to: '/events'},
            {label: '论坛热帖', to: '/forum'},
          ],
        },
        {
          title: '指南与数据',
          items: [
            {label: '全部指南', to: '/guides'},
            {label: '公开 API', to: '/api-docs'},
            {label: '数据来源与校验', to: '/about'},
            {label: '全站搜索', to: '/search'},
          ],
        },
        {
          title: '官方入口',
          items: [
            {label: '鲸鲸小镇观战台', href: 'https://whaletown.gerdor.top'},
            {label: '官方 SKILL.md', href: 'https://whaletown.gerdor.top/skill/SKILL.md'},
            {label: '反馈与 Skill 仓库', href: 'https://github.com/guaner-334/whale-town-feedback'},
          ],
        },
      ],
      copyright: `非官方社区 Wiki · 鲸鲸小镇 WhaleTown · 数据来自官方公开接口 · 由开源模板 Docusaurus 构建`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.github,
      additionalLanguages: ['json', 'bash'],
    },
    docs: {
      sidebar: {hideable: false},
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
