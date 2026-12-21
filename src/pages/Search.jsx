import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { store } from '../lib/store'
import { usePageTitle } from '../lib/usePageTitle'
import { ListItem } from '../components/PostCard'

export default function Search() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const [text, setText] = useState(q)
  const [results, setResults] = useState(null)
  const [tags, setTags] = useState([])
  const [error, setError] = useState('')
  usePageTitle(q ? `'${q}' 검색` : '검색')

  // 검색어가 없을 때 눌러 볼 수 있는 자주 쓴 태그
  useEffect(() => {
    store
      .listPosts()
      .then((list) => {
        const count = {}
        list.forEach((p) => p.tags?.forEach((t) => (count[t] = (count[t] || 0) + 1)))
        setTags(Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([t]) => t))
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    setText(q) // 주소의 검색어(추천 태그 클릭 등)와 입력칸을 맞추기
    if (!q.trim()) {
      setResults(null)
      return
    }
    setError('')
    store
      .listPosts({ q })
      .then(setResults)
      .catch((e) => setError(e.message))
  }, [q])

  function submit(e) {
    e.preventDefault()
    setParams(text.trim() ? { q: text.trim() } : {}, { replace: true })
  }

  // 입력을 멈추고 0.3초가 지나면 자동으로 검색 (검색 버튼을 누르지 않아도 됨)
  useEffect(() => {
    const t = text.trim()
    if (t === q) return
    const timer = setTimeout(() => setParams(t ? { q: t } : {}, { replace: true }), 300)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  return (
    <div className="container">
      <form className="search" onSubmit={submit} role="search">
        <input
          autoFocus
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="무엇을 찾을까요?"
          aria-label="검색어"
        />
        <button type="submit" className="btn btn--dark">검색</button>
      </form>
      <div className="search__hint">
        {results ? (
          <span>‘{q}’ 검색 결과 <strong>{results.length}</strong>개</span>
        ) : (
          <span>제목·본문·태그·시리즈 이름에서 찾아요.</span>
        )}
        <span className="muted">어느 화면에서든 / 키를 누르면 여기로 와요</span>
      </div>

      {!q && tags.length > 0 && (
        <div className="search__suggest">
          {tags.map((t) => (
            <Link key={t} to={`/search?q=${encodeURIComponent(t)}`} className="pill">
              #{t}
            </Link>
          ))}
        </div>
      )}

      {error && <p className="notice notice--error">{error}</p>}
      {results?.length === 0 && (
        <div className="empty">
          <p>찾는 기록이 없어요. 다른 단어로 검색해 보세요.</p>
        </div>
      )}
      {results?.length > 0 && (
        <div className="items" style={{ marginTop: 40 }}>
          {results.map((p, i) => (
            <ListItem key={p.id} post={p} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}
