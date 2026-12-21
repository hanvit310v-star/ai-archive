import { Link, NavLink, useLocation } from 'react-router'
import { site, KINDS } from '../config'
import { useAuth, useLogout } from '../lib/auth'

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
    </svg>
  )
}

export default function Header() {
  const { session, loading } = useAuth()
  const logout = useLogout()
  const { pathname, search } = useLocation()
  const kind = new URLSearchParams(search).get('kind')
  const onHome = pathname === '/'

  const tabs = [{ key: null, label: '전체' }, ...Object.entries(KINDS).map(([key, label]) => ({ key, label }))]

  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="logo">
          {site.name}
        </Link>
        <nav className="header__nav" aria-label="형식">
          {tabs.map((t) => (
            <Link
              key={t.label}
              to={t.key ? `/?kind=${t.key}` : '/'}
              className={onHome && kind === t.key ? 'nav-link is-active' : 'nav-link'}
            >
              {t.label}
            </Link>
          ))}
          <NavLink to="/about" className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}>
            소개
          </NavLink>
        </nav>
        <div className="header__actions">
          <Link to="/search" className="icon-btn" aria-label="검색">
            <SearchIcon />
          </Link>
          {!loading &&
            (session ? (
              <>
                <Link to="/drafts" className="text-btn">
                  서랍
                </Link>
                <button type="button" className="text-btn" onClick={logout}>
                  로그아웃
                </button>
                <Link to="/write" className="btn btn--dark btn--sm">
                  글쓰기
                </Link>
              </>
            ) : (
              <Link to={`/login?next=${encodeURIComponent(pathname)}`} className="btn btn--sm">
                로그인
              </Link>
            ))}
        </div>
      </div>
    </header>
  )
}
