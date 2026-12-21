import { Link } from 'react-router'
import { KINDS } from '../config'
import { formatDate } from '../lib/text'
import { coverOf, domainOf, KIND_EN, pad3 } from '../lib/posts'
import { reveal } from '../lib/motion'

// 형식 표시 배지 (예: 글, 영상) — 누를 수 없는 정보라 칩과 다른 모양
export function KindPill({ kind, as: As = 'span', ...rest }) {
  return (
    <As className="badge" {...rest}>
      {KINDS[kind] || '글'}
    </As>
  )
}

// 대표 이미지. 없으면 검은 바탕의 '글자 표지'를 대신 보여 줘요.
export function Cover({ post, no, ratio = '1 / 1' }) {
  const src = coverOf(post)
  return (
    <div className={src ? 'cover' : 'cover cover--type'} style={{ aspectRatio: ratio }}>
      {src ? (
        <img src={src} alt="" loading="lazy" />
      ) : (
        <div className="cover__type">
          <span className="cover__kind">{KIND_EN[post.kind] || 'Text'}</span>
          {no ? <span className="cover__no">No. {pad3(no)}</span> : null}
          <p className="cover__quote">{post.kind === 'link' ? domainOf(post.link_url) || post.title : post.subtitle || post.excerpt || post.title}</p>
        </div>
      )}
      {post.kind === 'video' && src && <span className="play" aria-hidden="true" />}
    </div>
  )
}

function Foot({ post, minutes }) {
  return (
    <dl className="card__foot">
      {post.series ? (
        <div>
          <dt>시리즈</dt>
          <dd>{post.series}</dd>
        </div>
      ) : null}
      {post.kind === 'link' && domainOf(post.link_url) ? (
        <div>
          <dt>출처</dt>
          <dd>{domainOf(post.link_url)}</dd>
        </div>
      ) : (
        <div>
          <dt>태그</dt>
          <dd>{post.tags?.length ? post.tags.slice(0, 2).map((t) => `#${t}`).join(' ') : '—'}</dd>
        </div>
      )}
      {minutes ? (
        <div>
          <dt>분량</dt>
          <dd>{minutes}분</dd>
        </div>
      ) : null}
    </dl>
  )
}

// 격자 카드 (홈 목록)
export function GridCard({ post, no, index = 0, to }) {
  return (
    <Link to={to || `/post/${post.id}`} className="card reveal" ref={reveal} style={{ '--d': `${(index % 3) * 90}ms` }}>
      <div className="card__top">
        <time>{formatDate(post.published_at || post.updated_at)}</time>
        <KindPill kind={post.kind} />
      </div>
      <Cover post={post} no={no} />
      <h3 className="card__title">
        <span className="u-line">{post.title || '제목 없음'}</span>
      </h3>
      {(post.subtitle || post.excerpt) && <p className="card__excerpt">{post.subtitle || post.excerpt}</p>}
      <Foot post={post} />
    </Link>
  )
}

// 맨 위 큰 기사 (최신 기록)
export function LeadCard({ post, no }) {
  return (
    <Link to={`/post/${post.id}`} className="lead reveal" ref={reveal}>
      <div className="lead__text">
        <p className="label">
          Latest · No. {pad3(no)}
        </p>
        <h2 className="lead__title">
          <span className="u-line">{post.title || '제목 없음'}</span>
        </h2>
        {post.subtitle && <p className="lead__sub">{post.subtitle}</p>}
        {post.excerpt && <p className="lead__excerpt">{post.excerpt}</p>}
        <div className="lead__meta">
          <KindPill kind={post.kind} />
          <time>{formatDate(post.published_at)}</time>
          <span className="lead__more">
            읽기 <Arrow />
          </span>
        </div>
      </div>
      <Cover post={post} no={no} ratio="4 / 3" />
    </Link>
  )
}

// 한 줄 목록 (검색·서랍·시리즈)
export function ListItem({ post, to, index, label }) {
  return (
    <Link to={to || `/post/${post.id}`} className="item reveal" ref={reveal} style={{ '--d': `${Math.min(index || 0, 6) * 50}ms` }}>
      <span className="item__no">{label ?? (index != null ? String(index + 1).padStart(2, '0') : '')}</span>
      <div className="item__body">
        <h3 className="item__title">
          <span className="u-line">{post.title || '제목 없음'}</span>
        </h3>
        {(post.subtitle || post.excerpt) && <p className="item__excerpt">{post.subtitle || post.excerpt}</p>}
      </div>
      <div className="item__side">
        <KindPill kind={post.kind} />
        <time>{formatDate(post.published_at || post.updated_at)}</time>
      </div>
      {coverOf(post) && (
        <div className="item__thumb">
          <img src={coverOf(post)} alt="" loading="lazy" />
        </div>
      )}
    </Link>
  )
}

export function Arrow({ dir = 'right' }) {
  const d = { right: 'M5 12h14M13 6l6 6-6 6', left: 'M19 12H5M11 6l-6 6 6 6', up: 'M12 19V5M6 11l6-6 6 6', out: 'M7 17L17 7M9 7h8v8' }[dir]
  return (
    <svg className="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
