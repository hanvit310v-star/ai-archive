import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { site, KINDS } from '../config'
import { store } from '../lib/store'
import { useAuth } from '../lib/auth'
import { usePageTitle } from '../lib/usePageTitle'
import PostCard from '../components/PostCard'

export default function Home() {
  const [params, setParams] = useSearchParams()
  const kind = params.get('kind')
  const tag = params.get('tag')
  const { session } = useAuth()
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState('')
  usePageTitle(tag ? `#${tag}` : kind ? KINDS[kind] : '')

  // 발행된 글을 한 번에 불러온 뒤, 형식·태그 필터는 화면에서 걸러요
  useEffect(() => {
    store
      .listPosts()
      .then(setPosts)
      .catch((e) => setError(e.message))
  }, [])

  const filtered = useMemo(
    () => (posts || []).filter((p) => (!kind || p.kind === kind) && (!tag || p.tags?.includes(tag))),
    [posts, kind, tag],
  )

  const popularTags = useMemo(() => {
    const count = {}
    ;(posts || []).forEach((p) => p.tags?.forEach((t) => (count[t] = (count[t] || 0) + 1)))
    return Object.entries(count)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 14)
      .map(([t]) => t)
  }, [posts])

  function toggleTag(t) {
    const next = new URLSearchParams(params)
    if (tag === t) next.delete('tag')
    else next.set('tag', t)
    setParams(next)
  }

  const [first, ...rest] = filtered
  const showHero = !kind && !tag

  return (
    <div className="container">
      {showHero ? (
        <section className="hero">
          <p className="eyebrow">{site.name}</p>
          <h1 className="hero__title">
            {site.tagline.split('\n').map((line, i) => (
              <span key={i}>
                {line}
                <br />
              </span>
            ))}
          </h1>
          <p className="hero__desc">{site.description}</p>
        </section>
      ) : (
        <section className="list-head">
          <p className="eyebrow">{tag ? '태그' : '형식'}</p>
          <h1 className="list-head__title">{tag ? `#${tag}` : KINDS[kind]}</h1>
          {posts && <p className="list-head__count">{filtered.length}개의 기록</p>}
        </section>
      )}

      {popularTags.length > 0 && (
        <div className="tags-bar" aria-label="태그">
          {popularTags.map((t) => (
            <button key={t} type="button" className={tag === t ? 'chip chip--btn is-active' : 'chip chip--btn'} onClick={() => toggleTag(t)}>
              #{t}
            </button>
          ))}
        </div>
      )}

      {error && <p className="notice notice--error">글을 불러오지 못했어요. {error}</p>}
      {!posts && !error && <div className="page-loading">불러오는 중…</div>}

      {posts && filtered.length === 0 && (
        <div className="empty">
          <p>아직 기록이 없어요.</p>
          {session && (
            <Link to="/write" className="btn btn--dark">
              첫 기록 남기기
            </Link>
          )}
        </div>
      )}

      {first && (
        <section className="posts">
          <PostCard post={first} variant="featured" />
          <div className="rows">
            {rest.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
