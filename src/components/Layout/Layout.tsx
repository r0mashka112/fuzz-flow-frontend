import { useState } from 'react';
import { NavLink, Outlet, useLocation, useSearchParams } from 'react-router-dom';
import { ThemeToggle } from '@/components/ThemeToggle/ThemeToggle';
import {
  CrashesIcon,
  DashboardIcon,
  LogoMark,
  ProjectsIcon,
  SearchIcon,
  SessionsIcon,
  SidebarCollapseIcon,
  SidebarExpandIcon,
} from './icons';
import './Layout.scss';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/sessions', label: 'Sessions', icon: SessionsIcon, end: false },
  { to: '/crashes', label: 'Crashes', icon: CrashesIcon, end: false },
  { to: '/projects', label: 'Projects', icon: ProjectsIcon, end: false },
];

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/sessions': 'Sessions',
  '/crashes': 'Crashes',
  '/projects': 'Projects',
};

const resolveTitle = (pathname: string): string => {
  if (PAGE_TITLES[pathname]) {
    return PAGE_TITLES[pathname];
  }

  if (pathname.startsWith('/sessions/')) {
    return 'Session details';
  }

  return 'Fuzz Flow';
};

const SEARCHABLE_PATHS = ['/sessions', '/crashes', '/projects'];

const isSearchablePage = (pathname: string): boolean =>
  SEARCHABLE_PATHS.some((path) => pathname === path);

export const Layout = () => {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('sidebar-collapsed') === 'true';
  });

  const toggleCollapsed = () => {
    setCollapsed((current) => {
      const next = !current;
      localStorage.setItem('sidebar-collapsed', String(next));
      return next;
    });
  };

  return (
    <div className="layout">
      <aside className="layout__sidebar" data-collapsed={collapsed}>
        <div className="layout__top">
          <div className="layout__logo">
            <LogoMark />
            <span className="layout__logo-text">Fuzz Flow</span>
          </div>

          <button
            type="button"
            className="layout__collapse-btn"
            onClick={toggleCollapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <SidebarExpandIcon /> : <SidebarCollapseIcon />}
          </button>
        </div>

        <nav className="layout__nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `layout__nav-item${isActive ? ' layout__nav-item--active' : ''}`}
            >
              <Icon />
              <span className="layout__nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="layout__main">
        <header className="layout__header">
          <div className="layout__mobile-logo">
            <LogoMark />
            <span className="layout__logo-text">Fuzz Flow</span>
          </div>

          <h1 className="layout__title">{resolveTitle(location.pathname)}</h1>

          <div className="layout__header-controls">
            {isSearchablePage(location.pathname) ? (
              <label className="layout__search">
                <SearchIcon />
                <input
                  type="search"
                  placeholder="Search sessions, crashes, projects…"
                  value={query}
                  onChange={(event) => {
                    const value = event.target.value;
                    const next = new URLSearchParams(searchParams);

                    if (value) {
                      next.set('q', value);
                    } else {
                      next.delete('q');
                    }

                    setSearchParams(next, { replace: true });
                  }}
                />
              </label>
            ) : null}
            <ThemeToggle />
          </div>
        </header>

        <main className="layout__content">
          <Outlet />
        </main>
      </div>

      <nav className="layout__bottom-nav" aria-label="Main navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `layout__bottom-nav-item${isActive ? ' layout__bottom-nav-item--active' : ''}`
            }
          >
            <Icon />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
