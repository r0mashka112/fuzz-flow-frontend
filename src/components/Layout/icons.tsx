import type { SVGProps } from 'react';

const base = (props: SVGProps<SVGSVGElement>) => ({
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  ...props,
});

export const DashboardIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg {...base(props)}>
    <path d="M3 11.5 12 4l9 7.5" />
    <path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9" />
  </svg>
);

export const SessionsIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg {...base(props)}>
    <rect x="3.5" y="4" width="17" height="16" rx="3" />
    <path d="M3.5 9.5h17" />
    <path d="M8 13h2M8 16.5h5" />
  </svg>
);

export const CrashesIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg {...base(props)}>
    <path d="M12 3.5 3 19.5h18z" />
    <path d="M12 9.5v4M12 16.5h.01" />
  </svg>
);

export const ProjectsIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg {...base(props)}>
    <path d="M3.5 7a1.5 1.5 0 0 1 1.5-1.5h4l2 2.5h8a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 17.5z" />
  </svg>
);

export const SidebarCollapseIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg {...base(props)}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <path d="M9 3v18" />
    <path d="m6 10-2 2 2 2" />
  </svg>
);

export const SidebarExpandIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg {...base(props)}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <path d="M9 3v18" />
    <path d="m14 10 2 2-2 2" />
  </svg>
);

export const SearchIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg {...base(props)}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-3.2-3.2" />
  </svg>
);

export const LogoMark = (props: SVGProps<SVGSVGElement>) => (
  <svg width={40} height={40} viewBox="0 0 64 64" {...props}>
    <path
        d="M10 32 L16 32 L19 18 L23 46 L27 26 L31 38 L35 20 L39 34 L43 32 L53 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
    />
    <circle cx="56" cy="32" r="7" style={{ fill: '#C8EE44' }} />
  </svg>
);
