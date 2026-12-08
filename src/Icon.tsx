import type { ReactNode } from 'react';

const icons: Record<string, ReactNode> = {
  search: <><circle cx="10.8" cy="10.8" r="6.2" /><path d="m16 16 4 4" /></>,
  filter: <path d="M4 5h16l-6 7v6l-4 2v-8z" />,
  chevron: <path d="m7 10 5 5 5-5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  columns: <><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M9 5v14m6-14v14" /></>,
  download: <path d="M12 3v12m-4-4 4 4 4-4M5 15v5h14v-5" />,
  more: <>{[5, 12, 19].map((y) => <circle key={y} cx="12" cy={y} r="1.35" fill="currentColor" stroke="none" />)}</>,
  eye: <><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  support: <path d="M4 13v-2a8 8 0 0 1 16 0v2M4 12h3v6H5a1 1 0 0 1-1-1zm16 0h-3v6h2a1 1 0 0 0 1-1zm-1 6c0 2-2 3-5 3" />,
  archive: <><rect x="4" y="4" width="16" height="5" rx="1" /><path d="M6 9v11h12V9m-8 4h4" /></>,
  down: <path d="M12 4v15m-5-5 5 5 5-5" />,
  up: <path d="M12 20V5m-5 5 5-5 5 5" />,
  sort: <path d="m9 8 3-3 3 3m-6 8 3 3 3-3" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
};

export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
}
