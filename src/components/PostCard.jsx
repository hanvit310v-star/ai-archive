import { Link } from 'react-router'
import { KINDS } from '../config'
import { formatDate } from '../lib/text'

export function PostMeta({ post, withTags = false }) {
  return (
    <div className="meta">
      <span className={`kind kind--${post.kind}`}>{KINDS[post.kind] || '글'}</span>
      <span className="dot" />
      <time>{formatDate(post.published_at || post.updated_at)}</time>
      {withTags &&
        post.tags?.slice(0, 3).map((t) => (
          <span key={t} className="meta__tag">
            #{t}
          </span>
        ))}
    </div>
  )
}

export default function PostCard({ post, variant = 'row', to }) {
  const href = to || `/post/${post.id}`

  if (variant === 'featured') {
    return (
      <Link to={href} className={post.cover_url ? 'featured' : 'featured featured--text'}>
        {post.cover_url && (
          <div className="featured__media">
            <img src={post.cover_url} alt="" loading="lazy" />
          </div>
        )}
        <div className="featured__body">
          <PostMeta post={post} />
          <h2 className="featured__title">{post.title || '제목 없음'}</h2>
          {post.subtitle && <p className="featured__subtitle">{post.subtitle}</p>}
          {post.excerpt && <p className="featured__excerpt">{post.excerpt}</p>}
        </div>
      </Link>
    )
  }

  return (
    <Link to={href} className="row">
      <div className="row__body">
        <h3 className="row__title">{post.title || '제목 없음'}</h3>
        <p className="row__excerpt">{post.subtitle || post.excerpt}</p>
        <PostMeta post={post} withTags />
      </div>
      {post.cover_url && (
        <div className="row__thumb">
          <img src={post.cover_url} alt="" loading="lazy" />
          {post.kind === 'video' && <span className="play-badge" aria-hidden="true">▶</span>}
        </div>
      )}
    </Link>
  )
}
