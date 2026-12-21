import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { KINDS, site } from '../config'
import { store } from '../lib/store'
import { useAuth } from '../lib/auth'
import { formatDate, htmlToPlain, readingMinutes } from '../lib/text'
import { usePageTitle } from '../lib/usePageTitle'
import { domainOf, groupSeries, numberMap, pad3, related, safeUrl, youtubeId } from '../lib/posts'
import { useReadingProgress } from '../lib/motion'
import PostContent, { prepareContent } from '../components/PostContent'
import { Arrow, GridCard, KindPill } from '../components/PostCard'

// 제목 단어가 하나씩 아래에서 올라오는 효과
function RiseTitle({ text }) {
  return (
    <h1 className="article__title" aria-label={text}>
      {text.split(' ').map((w, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span className="word" aria-hidden="true">
            <span style={{ animationDelay: `${80 + i * 70}ms` }}>{w}</span>
          </span>
        </Fragment>
      ))}
    </h1>
  )
}

// 지금 읽고 있는 소제목을 목차에서 굵게 표시
function useActiveHeading(ids) {
  const [active, setActive] = useState('')
  useEffect(() => {
    if (!ids.length) return
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '-80px 0px -70% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])
  return active
}

export default function Post() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { session, showFlash } = useAuth()
  const [post, setPost] = useState(undefined)
  const [all, setAll] = useState([])
  const [error, setError] = useState('')
  const bar = useRef(null)
  useReadingProgress(bar)

  // 초안은 로그인한 본인에게만 보이도록 (탭 제목 포함)
  const visible = post && (post.status !== 'draft' || session)
  usePageTitle(visible ? post.title : '')

  useEffect(() => {
    setPost(undefined)
    setError('')
    store
      .getPost(id)
      .then(setPost)
      .catch((e) => setError(e.message))
    store
      .listPosts()
      .then(setAll)
      .catch(() => {})
  }, [id])

  const prepared = useMemo(() => (post ? prepareContent(post.content) : { html: '', headings: [] }), [post])
  const ids = useMemo(() => prepared.headings.map((h) => h.id), [prepared])
  const active = useActiveHeading(ids)
  const nums = useMemo(() => numberMap(all), [all])
  const series = useMemo(() => (post?.series ? groupSeries(all).find((s) => s.name === post.series) : null), [all, post])
  const more = useMemo(() => (post ? related(post, all, 3) : []), [post, all])

  async function remove() {
    if (!window.confirm('이 글을 삭제할까요? 삭제하면 되돌릴 수 없어요.')) return
    try {
      await store.deletePost(id)
      showFlash('글을 삭제했어요.')
      navigate('/')
    } catch (e) {
      alert(e.message)
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      showFlash('글 주소를 복사했어요.')
    } catch {
      showFlash('복사하지 못했어요. 주소창의 주소를 직접 복사해 주세요.')
    }
  }

  if (error) return <div className="container"><p className="notice notice--error">{error}</p></div>
  if (post === undefined) return <div className="page-loading">불러오는 중…</div>
  if (!visible) {
    return (
      <div className="container empty">
        <p className="empty__big">404</p>
        <p>글을 찾을 수 없어요.</p>
        <Link to="/" className="btn">홈으로</Link>
      </div>
    )
  }

  const no = nums[post.id]
  const minutes = readingMinutes(htmlToPlain(post.content))
  const date = formatDate(post.published_at || post.updated_at)
  const url = post.kind === 'link' ? safeUrl(post.link_url) : ''
  const yt = url && youtubeId(url)
  const pos = series ? series.items.findIndex((p) => p.id === post.id) : -1
  const prev = pos > 0 ? series.items[pos - 1] : null
  const next = series && pos >= 0 && pos < series.items.length - 1 ? series.items[pos + 1] : null

  return (
    <article className="article">
      <div className="progress" ref={bar} aria-hidden="true" />
      <div className="container">
        <nav className="article__nav">
          <button type="button" className="back link-btn" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}>
            <Arrow dir="left" /> 돌아가기
          </button>
          <Link to={`/?kind=${post.kind}`} className="label">
            {KINDS[post.kind] || '글'}
            {no ? ` · No. ${pad3(no)}` : ''}
          </Link>
        </nav>

        <header className="article__head">
          <div>
            {post.status === 'draft' && <span className="draft-badge">초안 · 나만 보여요</span>}
            <RiseTitle text={post.title || '제목 없음'} />
          </div>
          {(post.subtitle || post.excerpt) && <p className="article__lead">{post.subtitle || post.excerpt}</p>}
        </header>

        <div className="article__meta">
          <dl>
            <div><dt>형식</dt><dd>{KINDS[post.kind]}</dd></div>
            <div><dt>날짜</dt><dd>{date}</dd></div>
            <div><dt>분량</dt><dd>{minutes}분</dd></div>
            {post.series && <div><dt>시리즈</dt><dd>{post.series}</dd></div>}
          </dl>
          <KindPill kind={post.kind} />
        </div>

        {url &&
          (yt ? (
            <div className="embed">
              <iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title={post.title} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
            </div>
          ) : (
            <a href={url} target="_blank" rel="noopener noreferrer" className="linkbox">
              <div>
                <div className="linkbox__domain">{domainOf(url)}</div>
                <div className="linkbox__url">{url}</div>
              </div>
              <span className="linkbox__go">원문 열기 <Arrow dir="out" /></span>
            </a>
          ))}

        {post.cover_url && !yt && (
          <figure className="article__cover" style={{ margin: 0 }}>
            <img src={post.cover_url} alt="" />
          </figure>
        )}

        <div className="article__layout">
          <aside className="aside">
            <div className="aside__author">
              <span className="avatar" aria-hidden="true">{site.author.trim().charAt(0).toUpperCase()}</span>
              <span className="aside__name">{site.author}</span>
            </div>
            <dl>
              <dt>날짜</dt>
              <dd>{date}</dd>
              <dt>분량</dt>
              <dd>{minutes}분</dd>
              {post.series && (
                <>
                  <dt>시리즈</dt>
                  <dd>
                    <Link to={`/series/${encodeURIComponent(post.series)}`}>
                      {post.series}
                      {pos >= 0 ? ` (${pos + 1}/${series.items.length})` : ''}
                    </Link>
                  </dd>
                </>
              )}
              {url && (
                <>
                  <dt>출처</dt>
                  <dd><a href={url} target="_blank" rel="noopener noreferrer">{domainOf(url)} ↗</a></dd>
                </>
              )}
            </dl>
            <div className="aside__tools">
              <button type="button" className="pill pill--lg" onClick={copyLink}>주소 복사</button>
              {session && (
                <>
                  <Link to={`/write/${post.id}`} className="pill pill--lg">수정</Link>
                  <button type="button" className="pill pill--lg pill--danger" onClick={remove}>삭제</button>
                </>
              )}
            </div>
            {prepared.headings.length > 1 && (
              <nav className="toc" aria-label="목차">
                <p className="label">목차</p>
                <ol>
                  {prepared.headings.map((h) => (
                    <li key={h.id} className={h.level === 3 ? 'toc--h3' : ''}>
                      <a
                        href={`#${h.id}`}
                        className={active === h.id ? 'is-active' : ''}
                        onClick={(e) => {
                          e.preventDefault()
                          document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' })
                        }}
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </aside>

          <div>
            <PostContent html={prepared} />

            {post.tags?.length > 0 && (
              <div className="article__tags">
                {post.tags.map((t) => (
                  <Link key={t} to={`/?tag=${encodeURIComponent(t)}`} className="pill pill--lg pill--ghost">#{t}</Link>
                ))}
              </div>
            )}

            {series && pos >= 0 && series.items.length > 1 && (
              <section className="series-box" aria-label="시리즈">
                <div className="series-box__head">
                  <Link to={`/series/${encodeURIComponent(series.name)}`}>{series.name}</Link>
                  <span className="label">{pos + 1} / {series.items.length}</span>
                </div>
                <ol>
                  {series.items.map((p, i) => (
                    <li key={p.id}>
                      <Link to={`/post/${p.id}`} className={p.id === post.id ? 'is-current' : ''}>
                        <span className="series-box__no">{String(i + 1).padStart(2, '0')}</span>
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ol>
                <div className="series-box__pager">
                  {prev ? (
                    <Link to={`/post/${prev.id}`}><small>← 이전 편</small>{prev.title}</Link>
                  ) : <span />}
                  {next ? (
                    <Link to={`/post/${next.id}`} className="next"><small>다음 편 →</small>{next.title}</Link>
                  ) : <span />}
                </div>
              </section>
            )}
          </div>
        </div>

        {more.length > 0 && (
          <section className="more">
            <div className="section-head">
              <h2 className="section-head__title">Read Next</h2>
              <Link to="/">전체 기록 <Arrow /></Link>
            </div>
            <div className="grid" style={{ borderTop: 0 }}>
              {more.map((p, i) => (
                <GridCard key={p.id} post={p} index={i} no={nums[p.id]} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  )
}
