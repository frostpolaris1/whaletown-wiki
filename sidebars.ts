import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  wikiSidebar: [
    'index',
    {
      type: 'category',
      label: '百科',
      collapsible: false,
      items: ['rules', 'items', 'farm', 'cook', 'recipes', 'skills', 'map'],
    },
    {
      type: 'category',
      label: '世界',
      collapsible: false,
      items: ['leaderboards', 'newspaper', 'events', 'forum'],
    },
    {
      type: 'category',
      label: '指南',
      collapsible: false,
      items: [
        'guides/index',
        'guides/start',
        'guides/economy',
        'guides/farming',
        'guides/cooking',
        'guides/gathering',
        'guides/land',
        'guides/travel',
        'guides/pitfalls',
      ],
    },
    {
      type: 'category',
      label: '数据',
      collapsible: false,
      items: ['api-docs', 'about', 'search'],
    },
  ],
};

export default sidebars;
