/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx,astro,md,mdx}'],
  important: '.wt-app',
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        ink: 'var(--wt-ink)', 'ink-2': 'var(--wt-ink-2)', muted: 'var(--wt-muted)',
        line: 'var(--wt-line)', 'line-strong': 'var(--wt-line-strong)',
        surface: 'var(--wt-surface)', 'surface-2': 'var(--wt-surface-2)', 'surface-3': 'var(--wt-surface-3)',
        brand: 'var(--wt-brand)', 'brand-strong': 'var(--wt-brand-strong)', 'brand-soft': 'var(--wt-brand-soft)',
        gold: 'var(--wt-gold)', 'gold-soft': 'var(--wt-gold-soft)', navy: 'var(--wt-navy)',
        paper: 'var(--wt-paper)', 'paper-2': 'var(--wt-paper-2)', 'paper-3': 'var(--wt-paper-3)', wood: 'var(--wt-wood)',
      },
      opacity: { 8: '0.08', 12: '0.12', 15: '0.15', 35: '0.35', 45: '0.45', 55: '0.55', 65: '0.65', 85: '0.85', 92: '0.92' },
      boxShadow: { 'hard-xs': '2px 2px 0 rgba(59,42,30,.18)', 'hard-sm': '3px 3px 0 rgba(59,42,30,.24)', hard: '5px 5px 0 rgba(59,42,30,.28)' },
      fontFamily: { sans: ['"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', '"Noto Sans SC"', 'system-ui', 'sans-serif'], serif: ['"Songti SC"', '"Noto Serif SC"', '"SimSun"', 'serif'] },
    },
  },
  plugins: [],
};
