import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { store } from '../lib/store'
import { usePageTitle } from '../lib/usePageTitle'
import PostCard from '../components/PostCard'

export default function Search() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const [text, setText] = useState(q)
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')
  usePageTitle(q ? `'${q}' 검색` : '검색')

  useEffect(() => {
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
    setParams(text.trim() ? { q: text.trim() } : {})
  }

  return (
    <div className="container">
      <form className="search" onSubmit={submit} role="search">
        <input
          autoFocus
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="제목, 내용, #태그로 찾아보세요"
          aria-label="검색어"
        />
        <button type="submit" className="btn btn--dark">검색</button>
      </form>

      {error && <p className="notice notice--error">{error}</p>}
      {results && (
        <p className="search__count">
          ‘{q}’ 검색 결과 <strong>{results.length}</strong>개
        </p>
      )}
      {results?.length === 0 && <div className="empty"><p>찾는 기록이 없어요. 다른 단어로 검색해 보세요.</p></div>}
      <div className="rows">
        {results?.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>
    </div>
  )
}
