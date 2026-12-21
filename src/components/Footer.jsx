import { Link } from 'react-router'
import { site } from '../config'
import { useAuth, useLogout } from '../lib/auth'
import { useFitText } from '../lib/motion'
import { Arrow } from './PostCard'

export default function Footer() {
  const { session } = useAuth()
  const logout = useLogout()
  const word = useFitText()

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__top">
          <p className="footer__desc">{site.description}</p>
          <nav className="footer__links" aria-label="꼬리말 메뉴">
            <Link to="/">기록</Link>
            <Link to="/series">시리즈</Link>
            <Link to="/about">소개</Link>
            <Link to="/search">검색</Link>
            {session ? (
              <button type="button" className="link-btn" onClick={logout}>
                로그아웃
              </button>
            ) : (
              <Link to="/login">로그인</Link>
            )}
          </nav>
          <button type="button" className="to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            맨 위로 <Arrow dir="up" />
          </button>
        </div>
        <div className="footer__word" aria-hidden="true">
          <span ref={word} className="fit">
            {site.name.toUpperCase()}
          </span>
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} {site.author}</span>
          <span>Personal archive of AI notes</span>
        </div>
      </div>
    </footer>
  )
}
