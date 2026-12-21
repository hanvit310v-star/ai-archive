import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { KINDS } from '../config'
import { store } from '../lib/store'
import { useAuth } from '../lib/auth'
import { formatDate, htmlToPlain, readingMinutes } from '../lib/text'
import { usePageTitle } from '../lib/usePageTitle'
import PostContent from '../components/PostContent'
import PostCard from '../components/PostCard'

export default function Post() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { session } = useAuth()
  const [post, setPost] = useState(undefined)
  const [more, setMore] = useState([])
  const [error, setError] = useState('')
  // 초안은 로그인한 본인에게만 보이도록 (탭 제목 포함)
  const visible = post && (post.status !== 'draft' || session)
  usePageTitle(visible ? post.title : '')

  useEffect(() => {
    setPost(undefined)
    store
      .getPost(id)
      .then(setPost)
      .catch((e) => setError(e.message))
    store
      .listPosts()
      .then((list) => setMore(list.filter((p) => p.id !== id).slice(0, 3)))
      .catch(() => {})
  }, [id])

  async function remove() {
    if (!window.confirm('이 글을 삭제할까요? 삭제하면 되돌릴 수 없어요.')) return
    try {
      await store.deletePost(id)
      navigate('/')
    } catch (e) {
      alert(e.message)
    }
  }

  if (error) return <div className="container"><p className="notice notice--error">{error}</p></div>
  if (post === undefined) return <div className="page-loading">불러오는 중…</div>
  // 초안은 로그인한 본인만 볼 수 있어요
  if (!visible) {
    return (
      <div className="container empty">
        <p>글을 찾을 수 없어요.</p>
        <Link to="/" className="btn">홈으로</Link>
      </div>
    )
  }

  const minutes = readingMinutes(htmlToPlain(post.content))

  return (
    <article className="article">
      <header className="article__head">
        {post.status === 'draft' && <span className="draft-badge">초안 · 나만 보여요</span>}
        <Link to={`/?kind=${post.kind}`} className={`kind kind--${post.kind}`}>
          {KINDS[post.kind] || '글'}
        </Link>
        <h1 className="article__title">{post.title}</h1>
        {post.subtitle && <p className="article__subtitle">{post.subtitle}</p>}
        <div className="article__meta">
          <time>{formatDate(post.published_at || post.updated_at)}</time>
          <span className="dot" />
          <span>{minutes}분 분량</span>
        </div>
      </header>

      {post.cover_url && (
        <figure className="article__cover">
          <img src={post.cover_url} alt="" />
        </figure>
      )}

      <div className="article__body">
        <PostContent html={post.content} />

        {post.tags?.length > 0 && (
          <div className="article__tags">
            {post.tags.map((t) => (
              <Link key={t} to={`/?tag=${encodeURIComponent(t)}`} className="chip chip--btn">
                #{t}
              </Link>
            ))}
          </div>
        )}

        {session && (
          <div className="owner-actions">
            <Link to={`/write/${post.id}`} className="btn">수정</Link>
            <button type="button" className="btn btn--danger" onClick={remove}>삭제</button>
          </div>
        )}
      </div>

      {more.length > 0 && (
        <section className="more">
          <div className="container">
            <h2 className="more__title">다른 기록</h2>
            <div className="rows">
              {more.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
