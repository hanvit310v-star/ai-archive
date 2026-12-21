import { Link } from 'react-router'
import { usePageTitle } from '../lib/usePageTitle'

export default function NotFound() {
  usePageTitle('페이지 없음')
  return (
    <div className="container empty">
      <p className="empty__big">404</p>
      <p>찾는 페이지가 없어요.</p>
      <Link to="/" className="btn">홈으로</Link>
    </div>
  )
}
