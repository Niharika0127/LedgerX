import React from 'react';

const paths = {
  heart: (
    <path d="M20.8 8.8c0 5.2-8.8 11-8.8 11S3.2 14 3.2 8.8A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z" />
  ),
  flag: (
    <path d="M5 21V4m0 1c5-4 9 4 14 0v10c-5 4-9-4-14 0" />
  ),
  landmark: (
    <path d="M3 9h18L12 3 3 9Zm2 2v7m4-7v7m6-7v7m4-7v7M3 21h18" />
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  percent: (
    <>
      <path d="M19 5 5 19" />
      <circle cx="7" cy="7" r="2" />
      <circle cx="17" cy="17" r="2" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 5 5" />
    </>
  ),
  bell: (
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
  ),
  wallet: (
    <>
      <rect x="3" y="5" width="18" height="15" rx="2.5" />
      <path d="M3 9h18m-5 5h2" />
    </>
  ),
  'arrow-down': <path d="M12 3v17m-7-7 7 7 7-7" />,
  'arrow-up': <path d="M12 21V4m-7 7 7-7 7 7" />,
  'piggy-bank': (
    <path d="M5 10a7 7 0 0 1 13-1h2v6h-2l-2 3H9l-2-3H5a5 5 0 0 1 0-5Zm2-4L5 4m11 4h.01M12 12v2" />
  ),
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  'trending-up': <path d="m3 17 6-6 4 3 8-9m-6 0h6v6" />,
  'trending-down': <path d="m3 7 6 6 4-3 8 9m-6 0h6v-6" />,
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5h8v2M3 12h18m-10 0v2h2v-2" />
    </>
  ),
  receipt: (
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6m-6 4h4" />
  ),
  dashboard: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <rect x="13" y="3" width="8" height="5" rx="1.5" />
      <rect x="13" y="10" width="8" height="11" rx="1.5" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" />
    </>
  ),
  finances: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M3 9h18M7 15h4" />
    </>
  ),
  twin: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0M12 12v4" />
    </>
  ),
  simulation: (
    <>
      <path d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8m-7.2 7.2-2.8 2.8" />
      <circle cx="12" cy="12" r="4" />
    </>
  ),
  projection: <path d="M3 17 9 11l4 4 8-9M15 6h6v6" />,
  goals: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  investments: <path d="M3 20V4m0 16h18M7 16l4-5 3 2 6-8" />,
  loans: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18M7 15h3" />
    </>
  ),
  risk: (
    <>
      <path d="M12 3 21 20H3L12 3Z" />
      <path d="M12 9v5m0 3h.01" />
    </>
  ),
  advisor: (
    <>
      <path d="M4 5h16v12H9l-5 4V5Z" />
      <path d="M8 9h8m-8 4h5" />
    </>
  ),
  timeline: <path d="M4 5v14m0-10h5l2 3h9m-3-3 3 3-3 3" />,
  reports: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="m19 13 2 1-2 4-2-1-2 1v2h-5v-2l-2-1-2 1-2-4 2-1v-2l-2-1 2-4 2 1 2-1V4h5v2l2 1 2-1 2 4-2 1z" />
    </>
  ),
  logout: <path d="M10 17l5-5-5-5m5 5H3m9-9h8v18h-8" />,
  send: <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />,
  check: <path d="m5 12 5 5L20 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />,
  trash: <path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14" />,
  download: <path d="M12 3v12m-5-5 5 5 5-5M5 20h14" />,
  printer: (
    <>
      <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="7" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />
    </>
  ),
  shield: <path d="M12 3 4 6.5v5.5c0 4.5 3.4 8.2 8 9.5 4.6-1.3 8-5 8-9.5V6.5L12 3Z" />,
};

const aliases = {
  'file-text': 'receipt',
  plane: 'timeline',
  scale: 'percent',
  cart: 'finances',
  clock: 'calendar',
  folder: 'reports',
  sparkles: 'advisor',
  clipboard: 'receipt',
  'digital-twin': 'twin',
};

export default function Icon({ name, size = 18, className = '' }) {
  const key = aliases[name] || name;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[key] || paths.dashboard}
    </svg>
  );
}
