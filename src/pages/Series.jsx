import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { store } from '../lib/store'
import { usePageTitle } from '../lib/usePageTitle'
import { groupSeries } from '../lib/posts'
import { ListItem, Arrow } from '../components/PostCard'
import { SeriesRow } from './Home'

// 시리즈 목록(/series)과 시리즈 하나(/series/이름)를 함께 보여 주는 화면
export default function Series() {
  const { name } = useParams()
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState('')
  usePageTitle(name ? name : '시리즈')

  useEffect(() => {
    store
      .listPosts()
      .then(setPosts)
      .catch((e) => setError(e.message))
  }, [])

  const series = useMemo(() => groupSeries(posts || []), [posts])
  const current = name ? series.find((s) => s.name === name) : null

  return (
    <div className="container">
      <section className="list-head">
        <div>
          {name ? (
            <Link to="/series" className="back">
              <Arrow dir="left" /> All Series
            </Link>
          ) : (
            <p className="label">Series</p>
          )}
          <h1 className="list-head__title">{name || '시리즈'}</h1>
        </div>
        {posts && (
          <p className="list-head__count">
            {name ? (current ? `${current.items.length}편 · 먼저 쓴 순서대로 읽어요` : '') : `${series.length}개의 시리즈`}
          </p>
        )}
      </section>

      {error && <p className="notice notice--error">{error}</p>}
      {!posts && !error && <div className="page-loading">불러오는 중…</div>}

      {posts && !name && (
        series.length ? (
          <div className="series-list">
            {series.map((s, i) => (
              <SeriesRow key={s.name} s={s} i={i} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>아직 시리즈가 없어요. 글쓰기 화면의 ‘시리즈’ 칸에 이름을 적으면 같은 이름끼리 묶여요.</p>
          </div>
        )
      )}

      {posts && name && (
        current ? (
          <div className="items" style={{ borderTop: 0 }}>
            {current.items.map((p, i) => (
              <ListItem key={p.id} post={p} index={i} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>‘{name}’ 시리즈를 찾을 수 없어요.</p>
            <Link to="/series" className="btn">시리즈 목록</Link>
          </div>
        )
      )}
    </div>
  )
}
