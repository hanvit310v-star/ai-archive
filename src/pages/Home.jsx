import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { site, KINDS } from '../config'
import { store } from '../lib/store'
import { useAuth } from '../lib/auth'
import { usePageTitle } from '../lib/usePageTitle'
import { groupSeries, numberMap, coverOf } from '../lib/posts'
import { useFitText, reveal } from '../lib/motion'
import { formatDate } from '../lib/text'
import { GridCard, LeadCard, Arrow } from '../components/PostCard'

const PAGE = 9 // 한 번에 보여 줄 카드 수 (더 보기로 이어서)

function Masthead({ posts, seriesCount }) {
  const ref = useFitText()
  const word = 'Archive'
  const latest = posts[0]
  return (
    <section className="masthead">
      <h1 className="masthead__word" aria-label={site.name}>
        <span ref={ref} className="fit">
          {word.split('').map((ch, i) => (
            <span key={i} style={{ animationDelay: `${120 + i * 60}ms` }}>
              {ch}
            </span>
          ))}
        </span>
      </h1>
      <div className="masthead__row">
        <p className="masthead__tag">{site.tagline}</p>
        <p className="masthead__desc">{site.description}</p>
        <dl className="stats">
          <div>
            <dt>기록</dt>
            <dd>{posts.length}</dd>
          </div>
          <div>
            <dt>시리즈</dt>
            <dd>{seriesCount}</dd>
          </div>
          <div>
            <dt>최근</dt>
            <dd style={{ fontSize: '0.62em', paddingTop: '0.35em' }}>{latest ? formatDate(latest.published_at).slice(2) : '—'}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

// 자주 쓴 태그가 천천히 흘러가는 띠 (마우스를 올리면 멈춰요)
function Ticker({ tags }) {
  if (tags.length < 3) return null
  const loop = [...tags, ...tags]
  return (
    <div className="ticker" aria-label="자주 쓴 태그">
      <div className="ticker__track" style={{ '--t': `${Math.max(24, tags.length * 4)}s` }}>
        {loop.map((t, i) => (
          <Link key={i} to={`/?tag=${encodeURIComponent(t)}`} tabIndex={i >= tags.length ? -1 : 0} aria-hidden={i >= tags.length}>
            #{t}
          </Link>
        ))}
      </div>
    </div>
  )
}

export default function Home() {
  const [params, setParams] = useSearchParams()
  const kind = params.get('kind')
  const tag = params.get('tag')
  const { session } = useAuth()
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState('')
  const [shown, setShown] = useState(PAGE)
  const [showTags, setShowTags] = useState(false)
  usePageTitle(tag ? `#${tag}` : kind ? KINDS[kind] : '')

  // 발행된 글을 한 번에 불러온 뒤, 형식·태그 필터는 화면에서 걸러요
  useEffect(() => {
    store
      .listPosts()
      .then(setPosts)
      .catch((e) => setError(e.message))
  }, [])

  useEffect(() => setShown(PAGE), [kind, tag])

  const all = useMemo(() => posts || [], [posts])
  const numbers = useMemo(() => numberMap(all), [all])
  const series = useMemo(() => groupSeries(all), [all])
  const filtered = useMemo(() => all.filter((p) => (!kind || p.kind === kind) && (!tag || p.tags?.includes(tag))), [all, kind, tag])
  const kindCount = useMemo(() => {
    const c = {}
    all.forEach((p) => (c[p.kind] = (c[p.kind] || 0) + 1))
    return c
  }, [all])
  const tags = useMemo(() => {
    const count = {}
    all.forEach((p) => p.tags?.forEach((t) => (count[t] = (count[t] || 0) + 1)))
    return Object.entries(count)
      .sort((a, b) => b[1] - a[1])
      .map(([t]) => t)
  }, [all])

  const isFront = !kind && !tag
  const lead = isFront ? filtered[0] : null
  const rest = isFront ? filtered.slice(1) : filtered

  function setFilter(key, value) {
    const next = new URLSearchParams(params)
    if (!value || params.get(key) === value) next.delete(key)
    else next.set(key, value)
    setParams(next)
  }

  return (
    <div className="container">
      {isFront ? (
        <>
          <Masthead posts={all} seriesCount={series.length} />
          <Ticker tags={tags.slice(0, 12)} />
        </>
      ) : (
        <section className="list-head">
          <div>
            <p className="label">{tag ? 'Tag' : 'Category'}</p>
            <h1 className="list-head__title">{tag ? `#${tag}` : KINDS[kind]}</h1>
          </div>
          {posts && <p className="list-head__count">{filtered.length}개의 기록</p>}
        </section>
      )}

      <div className="filters">
        <p className="label">Categories</p>
        <div className="filters__group" role="group" aria-label="형식으로 거르기">
          <button type="button" className={!kind ? 'pill is-active' : 'pill'} onClick={() => setFilter('kind', null)}>
            전체 <span className="pill__n">{all.length}</span>
          </button>
          {Object.entries(KINDS).map(([k, label]) => (
            <button key={k} type="button" className={kind === k ? 'pill is-active' : 'pill'} onClick={() => setFilter('kind', k)} aria-pressed={kind === k}>
              {label} <span className="pill__n">{kindCount[k] || 0}</span>
            </button>
          ))}
          {tags.length > 0 && (
            <button type="button" className={showTags || tag ? 'pill pill--ghost is-active' : 'pill pill--ghost'} onClick={() => setShowTags((v) => !v)} aria-expanded={showTags}>
              태그 {showTags ? '−' : '+'}
            </button>
          )}
        </div>
      </div>
      {(showTags || tag) && (
        <div className="filters__tags" aria-label="태그로 거르기">
          {tags.map((t) => (
            <button key={t} type="button" className={tag === t ? 'pill is-active' : 'pill pill--ghost'} onClick={() => setFilter('tag', t)}>
              #{t}
            </button>
          ))}
        </div>
      )}

      {error && <p className="notice notice--error">글을 불러오지 못했어요. {error}</p>}
      {!posts && !error && <div className="page-loading">불러오는 중…</div>}

      {posts && filtered.length === 0 && (
        <div className="empty">
          <p>{isFront ? '아직 기록이 없어요.' : '이 분류에는 아직 기록이 없어요.'}</p>
          {session ? (
            <Link to={kind ? `/write?kind=${kind}` : '/write'} className="btn btn--dark">
              {kind === 'link' ? '링크 기록하기' : '첫 기록 남기기'} <Arrow />
            </Link>
          ) : (
            !isFront && (
              <Link to="/" className="btn">
                전체 기록 보기
              </Link>
            )
          )}
        </div>
      )}

      {lead && <LeadCard post={lead} no={numbers[lead.id]} />}

      {rest.length > 0 && (
        <div className="grid" style={lead ? { borderTop: 0, marginTop: 0 } : undefined}>
          {rest.slice(0, shown).map((p, i) => (
            <GridCard key={p.id} post={p} no={numbers[p.id]} index={i} />
          ))}
        </div>
      )}
      {rest.length > shown && (
        <div className="load-more">
          <button type="button" className="btn" onClick={() => setShown((n) => n + PAGE)}>
            더 보기 <span className="muted">({rest.length - shown})</span>
          </button>
        </div>
      )}

      {isFront && series.length > 0 && (
        <section>
          <div className="section-head">
            <h2 className="section-head__title">Series</h2>
            <Link to="/series">
              전체 시리즈 <Arrow />
            </Link>
          </div>
          <div className="series-list">
            {series.slice(0, 4).map((s, i) => (
              <SeriesRow key={s.name} s={s} i={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export function SeriesRow({ s, i }) {
  const thumb = s.items.map(coverOf).find(Boolean)
  return (
    <Link to={`/series/${encodeURIComponent(s.name)}`} className="series-row reveal" ref={reveal} style={{ '--d': `${i * 70}ms` }}>
      <span className="series-row__no">{String(i + 1).padStart(2, '0')}</span>
      <span className="series-row__name">{s.name}</span>
      <span className="series-row__count">{s.items.length}편 · {formatDate(s.latest.published_at)}</span>
      <span className="series-row__thumb">{thumb && <img src={thumb} alt="" loading="lazy" />}</span>
    </Link>
  )
}
