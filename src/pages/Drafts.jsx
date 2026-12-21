import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { store } from '../lib/store'
import { usePageTitle } from '../lib/usePageTitle'
import PostCard from '../components/PostCard'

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
        <p className="eyebrow">서랍</p>
        <h1 className="list-head__title">작성 중인 글</h1>
        <p className="list-head__count">임시저장한 글은 나만 볼 수 있어요.</p>
      </section>
      {error && <p className="notice notice--error">{error}</p>}
      {!drafts && !error && <div className="page-loading">불러오는 중…</div>}
      {drafts && drafts.length === 0 && (
        <div className="empty">
          <p>서랍이 비어 있어요.</p>
          <Link to="/write" className="btn btn--dark">새 글 쓰기</Link>
        </div>
      )}
      <div className="rows">
        {drafts?.map((p) => (
          <PostCard key={p.id} post={p} to={`/write/${p.id}`} />
        ))}
      </div>
    </div>
  )
}
