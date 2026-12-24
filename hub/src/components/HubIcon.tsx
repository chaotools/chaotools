import type { SVGProps } from 'react';

export type HubIconName = 'search' | 'arrow' | 'grid' | 'dev' | 'ai' | 'fun' | 'life' | 'bookmark' | 'sun' | 'moon' | 'user' | 'lock';

const paths: Record<HubIconName, React.ReactNode> = {
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></>,
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6" /></>,
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.3" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.3" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.3" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.3" /></>,
  dev: <><path d="m8.6 6-6 6 6 6m6.8-12 6 6-6 6M14 4l-4 16" /></>,
  ai: <><path d="M12 2.5c.9 5.6 3.9 8.6 9.5 9.5-5.6.9-8.6 3.9-9.5 9.5-.9-5.6-3.9-8.6-9.5-9.5 5.6-.9 8.6-3.9 9.5-9.5Z" /><path d="M19 3v4m-2-2h4" /></>,
  fun: <><path d="M7.5 6h9a4 4 0 0 1 3.9 3.2l1.1 5.9a2.8 2.8 0 0 1-4.5 2.7l-3.2-2.3H10l-3.2 2.3a2.8 2.8 0 0 1-4.5-2.7l1.1-5.9A4 4 0 0 1 7.5 6Z" /><path d="M8 8.8v5m-2.5-2.5h5m6.5-.3h.01m2 2h.01" /></>,
  life: <><rect x="4" y="7" width="16" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 12h16m-9 0v2h2v-2" /></>,
  bookmark: <path d="M6.5 4h11v16l-5.5-3.9L6.5 20z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" /></>,
  moon: <path d="M20.5 14.4A8.9 8.9 0 0 1 9.6 3.5a9 9 0 1 0 10.9 10.9Z" />,
  user: <><circle cx="12" cy="8" r="3.3" /><path d="M5 20v-2.2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5V20" /></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" /></>,
};

export function HubIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: HubIconName }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>{paths[name]}</svg>;
}

export function categoryIcon(categoryId: string): HubIconName {
  return categoryId === 'dev' || categoryId === 'ai' || categoryId === 'fun' || categoryId === 'life' ? categoryId : 'grid';
}
