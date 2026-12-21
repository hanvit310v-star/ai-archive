import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { store } from '../lib/store'
import { usePageTitle } from '../lib/usePageTitle'
import { ListItem, Arrow } from '../components/PostCard'

export default function Drafts() {
  const [drafts, setDrafts] = useState(null)
  const [error, setError] = useState('')
  usePageTitle('서랍')

  useEffect(() => {
    store
      .listPosts({ status: 'draft' })
      .then(setDrafts)
      .catch((e) => setError(e.message))
  }, [])

  return (
    <div className="container">
      <section className="list-head">
        <div>
          <p className="label">Drafts · 나만 보여요</p>
          <h1 className="list-head__title">서랍</h1>
        </div>
        <Link to="/write" className="btn btn--dark">
          새 글 쓰기 <Arrow />
        </Link>
      </section>
      {error && <p className="notice notice--error">{error}</p>}
      {!drafts && !error && <div className="page-loading">불러오는 중…</div>}
      {drafts && drafts.length === 0 && (
        <div className="empty">
          <p>서랍이 비어 있어요. 임시저장한 글이 여기에 모여요.</p>
        </div>
      )}
      {drafts?.length > 0 && (
        <div className="items" style={{ borderTop: 0 }}>
          {drafts.map((p, i) => (
            <ListItem key={p.id} post={p} index={i} to={`/write/${p.id}`} />
          ))}
        </div>
      )}
    </div>
  )
}
