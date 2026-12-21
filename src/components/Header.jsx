import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { site } from '../config'
import { useAuth, useLogout } from '../lib/auth'

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
    </svg>
  )
}

const navClass = ({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')

export default function Header() {
  const { session, loading } = useAuth()
  const logout = useLogout()
  const { pathname } = useLocation()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // 아래로 스크롤하면 머리말을 숨기고, 위로 올리면 다시 보여 줘요 (읽기에 집중)
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 8)
      setHidden(y > 160 && y > last)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`header${hidden ? ' is-hidden' : ''}${scrolled ? ' is-scrolled' : ''}`}>
      <div className="header__inner">
        <Link to="/" className="logo" aria-label={`${site.name} 홈`}>
          {site.name}
        </Link>
        <nav className="header__nav" aria-label="주 메뉴">
          <NavLink to="/" end className={navClass}>
            기록
          </NavLink>
          <NavLink to="/series" className={navClass}>
            시리즈
          </NavLink>
          <NavLink to="/about" className={navClass}>
            소개
          </NavLink>
        </nav>
        <div className="header__actions">
          <span className="header__rule" aria-hidden="true" />
          <Link to="/search" className="icon-btn" aria-label="검색 (단축키 /)" title="검색 ( / )">
            <SearchIcon />
          </Link>
          {!loading &&
            (session ? (
              <>
                <NavLink to="/drafts" className={navClass}>
                  서랍
                </NavLink>
                <button type="button" className="nav-link" onClick={logout}>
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
