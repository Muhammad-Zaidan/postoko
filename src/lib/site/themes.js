// Storefront themes. Each one is a set of CSS variables plus font choices;
// `accent` can be overridden by the user (or auto-picked from product photos).
export const SITE_THEMES = [
  {
    id: 'modern',
    label: 'Modern',
    accent: '#f97316',
    fonts: { head: 'Plus Jakarta Sans', body: 'Plus Jakarta Sans', google: 'Plus+Jakarta+Sans:wght@400;500;600;700;800' },
    vars: { bg: '#ffffff', surface: '#f6f7f9', card: '#ffffff', text: '#0f172a', muted: '#64748b', border: '#e5e7eb', radius: '18px', heroBg: 'linear-gradient(180deg,#fff7ed 0%,#ffffff 100%)' },
    dark: false,
  },
  {
    id: 'hangat',
    label: 'Hangat',
    accent: '#b45309',
    fonts: { head: 'Fraunces', body: 'DM Sans', google: 'Fraunces:opsz,wght@9..144,600;9..144,700&family=DM+Sans:wght@400;500;700' },
    vars: { bg: '#fbf6ee', surface: '#f3eadb', card: '#fffdf8', text: '#2b1d12', muted: '#7c6a58', border: '#e8dcc8', radius: '14px', heroBg: 'radial-gradient(1200px 500px at 80% -10%,#f6dcb5 0%,#fbf6ee 60%)' },
    dark: false,
  },
  {
    id: 'elegan',
    label: 'Elegan',
    accent: '#111111',
    fonts: { head: 'Playfair Display', body: 'Inter', google: 'Playfair+Display:wght@600;700&family=Inter:wght@400;500;600' },
    vars: { bg: '#f8f7f4', surface: '#efede8', card: '#ffffff', text: '#111111', muted: '#6b6b6b', border: '#e2dfd8', radius: '4px', heroBg: '#f8f7f4' },
    dark: false,
  },
  {
    id: 'segar',
    label: 'Segar',
    accent: '#10b981',
    fonts: { head: 'Nunito', body: 'Nunito', google: 'Nunito:wght@400;600;700;800;900' },
    vars: { bg: '#f4fbf8', surface: '#e7f6ef', card: '#ffffff', text: '#0b2b22', muted: '#557a6d', border: '#d4ece1', radius: '24px', heroBg: 'radial-gradient(900px 420px at 15% -10%,#c9f2df 0%,#f4fbf8 65%)' },
    dark: false,
  },
  {
    id: 'gelap',
    label: 'Gelap',
    accent: '#a78bfa',
    fonts: { head: 'Space Grotesk', body: 'Inter', google: 'Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600' },
    vars: { bg: '#0b0b10', surface: '#15151d', card: '#13131a', text: '#f4f4f6', muted: '#9a9aab', border: '#26263a', radius: '16px', heroBg: 'radial-gradient(1000px 480px at 70% -20%,#2a1f4d 0%,#0b0b10 60%)' },
    dark: true,
  },
];

export const getSiteTheme = (id) => SITE_THEMES.find((t) => t.id === id) || SITE_THEMES[0];
