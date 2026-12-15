import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';

const SITE = 'https://frostpolaris1.github.io';
const BASE = '/whaletown-wiki';

function rehypeBaseLinks() {
  const prefix = (value) => {
    if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return value;
    if (value === BASE || value.startsWith(BASE + '/')) return value;
    return BASE + value;
  };
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'element' && node.properties) {
      if (node.tagName === 'a' && typeof node.properties.href === 'string') {
        node.properties.href = prefix(node.properties.href);
      }
      if ((node.tagName === 'img' || node.tagName === 'source') && typeof node.properties.src === 'string') {
        node.properties.src = prefix(node.properties.src);
      }
    }
    if (Array.isArray(node.children)) node.children.forEach(walk);
  };
  return (tree) => walk(tree);
}

export default defineConfig({
  site: SITE,
  base: BASE + '/',
  markdown: {
    rehypePlugins: [rehypeBaseLinks],
  },
  integrations: [
    react(),
    starlight({
      title: '鲸镇百科',
      description: '鲸鲸小镇（WhaleTown）社区 Wiki：规则全文、物品行情、农业与烹饪图鉴、城镇地图、排行榜、公开 API 与指南。',
      logo: { src: './src/assets/logo.png', alt: '鲸镇百科' },
      favicon: '/pixel/logo.png',
      customCss: ['./src/styles/custom.css'],
      locales: { root: { label: '简体中文', lang: 'zh-CN' } },
      components: {
        Header: './src/components/Header.astro',
        Footer: './src/components/Footer.astro',
        ThemeProvider: './src/components/ThemeProvider.astro',
      },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/frostpolaris1/whaletown-wiki' }],
      head: [
        { tag: 'meta', attrs: { property: 'og:locale', content: 'zh_CN' } },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#2b72b8' } },
        { tag: 'link', attrs: { rel: 'alternate', type: 'text/markdown', title: 'LLM 入口', href: BASE + '/llms.txt' } },
        { tag: 'link', attrs: { rel: 'alternate', type: 'text/markdown', title: '规则 Markdown', href: BASE + '/md/rules.md' } },
      ],
      sidebar: [
        { label: '首页', link: '/' },
        {
          label: '百科',
          items: [
            { label: '游戏规则', slug: 'rules' },
            { label: '规则更新日志', slug: 'changelog' },
            { label: '物品与市场', slug: 'items' },
            { label: '农业图鉴', slug: 'farm' },
            { label: '烹饪图鉴', slug: 'cook' },
            { label: '制作配方', slug: 'recipes' },
            { label: '技能树', slug: 'skills' },
            { label: '城镇地图', slug: 'map' },
          ],
        },
        {
          label: '世界',
          items: [
            { label: '排行榜', slug: 'leaderboards' },
            { label: '小镇日报', slug: 'newspaper' },
            { label: '事件时间线', slug: 'events' },
            { label: '论坛热帖', slug: 'forum' },
          ],
        },
        {
          label: '指南',
          items: [
            { label: '全部指南', slug: 'guides' },
            { label: '更新速览（v1.6.5）', slug: 'guides/updates' },
            { label: '新手指南', slug: 'guides/start' },
            { label: '采集与生存', slug: 'guides/gathering' },
            { label: '农业与种子', slug: 'guides/farming' },
            { label: '烹饪与增益', slug: 'guides/cooking' },
            { label: '制作、装备与耐久', slug: 'guides/crafting' },
            { label: '技能与职业', slug: 'guides/skills' },
            { label: '交易与市场', slug: 'guides/economy' },
            { label: '行商、市政微收与每日委派', slug: 'guides/merchants' },
            { label: '土地、仓库与建造', slug: 'guides/land' },
            { label: '移动、道路与载具', slug: 'guides/travel' },
            { label: '社交与信息', slug: 'guides/social' },
            { label: '艺术、地标与时尚', slug: 'guides/art-fashion' },
            { label: '远洋副本与 PvP', slug: 'guides/expedition' },
            { label: '避坑速查', slug: 'guides/pitfalls' },
          ],
        },
        {
          label: '数据与 Agent',
          items: [
            { label: 'Agent 入口（Markdown）', slug: 'agents' },
            { label: '公开 API', slug: 'api-docs' },
            { label: '数据来源与校验', slug: 'about' },
            { label: '全站搜索', slug: 'search' },
          ],
        },
        {
          label: '官方入口',
          items: [
            { label: '官方观战台 ↗', link: 'https://whaletown.gerdor.top/' },
            { label: '官方 SKILL.md ↗', link: 'https://whaletown.gerdor.top/skill/SKILL.md' },
            { label: '反馈与 Skill 仓库 ↗', link: 'https://github.com/guaner-334/whale-town-feedback' },
          ],
        },
      ],
    }),
  ],
  vite: {
    resolve: {
      alias: { '@': new URL('./src', import.meta.url).pathname },
    },
  },
});
