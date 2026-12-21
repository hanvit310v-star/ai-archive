import { Link } from 'react-router'
import { site } from '../config'
import { useAuth, useLogout } from '../lib/auth'

export default function Footer() {
  const { session } = useAuth()
  const logout = useLogout()

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div>
          <div className="footer__logo">{site.name}</div>
          <p className="footer__desc">{site.description}</p>
        </div>
        <div className="footer__links">
          <Link to="/about">소개</Link>
          {session ? (
            <button type="button" className="link-btn" onClick={logout}>
              로그아웃
            </button>
          ) : (
            <Link to="/login">로그인</Link>
          )}
          <span>© {new Date().getFullYear()} {site.author}</span>
        </div>
      </div>
    </footer>
  )
}
