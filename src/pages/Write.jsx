import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { KINDS, MAX_UPLOAD_MB } from '../config'
import { store, isDemo } from '../lib/store'
import { formatTime, htmlToPlain, makeExcerpt } from '../lib/text'
import { usePageTitle } from '../lib/usePageTitle'
import Editor from '../components/editor/Editor'
import TagInput from '../components/TagInput'

export default function Write() {
  const { id } = useParams()
  const navigate = useNavigate()
  const coverInput = useRef(null)
  const titleRef = useRef(null)

  const [loaded, setLoaded] = useState(!id)
  const [status, setStatus] = useState('draft')
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [kind, setKind] = useState('article')
  const [tags, setTags] = useState([])
  const [cover, setCover] = useState('')
  const [content, setContent] = useState('')
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  usePageTitle(id ? '글 수정' : '새 글')

  // 수정할 글 불러오기
  useEffect(() => {
    if (!id) return
    store.getPost(id).then((p) => {
      if (!p) {
        setMessage('글을 찾을 수 없어요.')
        setLoaded(true)
        return
      }
      setStatus(p.status)
      setTitle(p.title || '')
      setSubtitle(p.subtitle || '')
      setKind(p.kind || 'article')
      setTags(p.tags || [])
      setCover(p.cover_url || '')
      setContent(p.content || '')
      setLoaded(true)
    })
  }, [id])

  // 저장하지 않고 창을 닫으려 하면 한 번 물어보기
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  // 제목 칸 높이를 글자 수에 맞게 자동 조절
  useEffect(() => {
    const el = titleRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = el.scrollHeight + 'px'
  }, [title, loaded])

  const touch = (setter) => (v) => {
    setter(v)
    setDirty(true)
  }

  async function uploadCover(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return alert(`${MAX_UPLOAD_MB}MB 이하 사진만 올릴 수 있어요.`)
    setMessage('커버 사진 올리는 중…')
    try {
      setCover(await store.uploadFile(file))
      setDirty(true)
      setMessage('')
    } catch (err) {
      setMessage(err.message)
    }
  }

  async function save(nextStatus) {
    if (!title.trim()) {
      setMessage('제목을 입력해 주세요.')
      titleRef.current?.focus()
      return
    }
    setSaving(true)
    setMessage('')
    const plain = htmlToPlain(content)
    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim(),
      kind,
      tags,
      cover_url: cover || null,
      content,
      excerpt: makeExcerpt(plain),
      plain_text: [title, subtitle, tags.join(' '), plain].join('\n'),
      status: nextStatus,
    }
    try {
      const saved = await store.savePost(id, payload)
      setDirty(false)
      setStatus(nextStatus)
      if (nextStatus === 'published') {
        navigate(`/post/${saved.id}`)
      } else {
        if (!id) navigate(`/write/${saved.id}`, { replace: true })
        setMessage(`임시저장했어요 · ${formatTime()}`)
      }
    } catch (err) {
      setMessage(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (!loaded) return <div className="page-loading">불러오는 중…</div>

  const isPublished = status === 'published'

  return (
    <div className="write">
      <div className="write-bar">
        <Link to={id ? `/post/${id}` : '/'} className="text-btn" onClick={(e) => dirty && !confirm('저장하지 않은 내용이 사라져요. 나갈까요?') && e.preventDefault()}>
          ← 나가기
        </Link>
        <span className="write-bar__msg" role="status">
          {message || (isDemo ? '체험 모드 · 이 브라우저에만 저장돼요' : dirty ? '저장되지 않은 변경 사항' : '')}
        </span>
        <div className="write-bar__actions">
          {isPublished ? (
            <>
              <button type="button" className="btn btn--sm" disabled={saving} onClick={() => save('draft')}>
                초안으로 내리기
              </button>
              <button type="button" className="btn btn--dark btn--sm" disabled={saving} onClick={() => save('published')}>
                수정 완료
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn--sm" disabled={saving} onClick={() => save('draft')}>
                임시저장
              </button>
              <button type="button" className="btn btn--dark btn--sm" disabled={saving} onClick={() => save('published')}>
                발행하기
              </button>
            </>
          )}
        </div>
      </div>

      <div className="write__cover">
        {cover ? (
          <div className="cover-preview">
            <img src={cover} alt="커버 사진 미리보기" />
            <div className="cover-preview__actions">
              <button type="button" className="btn btn--sm" onClick={() => coverInput.current.click()}>변경</button>
              <button type="button" className="btn btn--sm" onClick={() => touch(setCover)('')}>삭제</button>
            </div>
          </div>
        ) : (
          <button type="button" className="cover-drop" onClick={() => coverInput.current.click()}>
            <span className="cover-drop__plus">＋</span>
            커버 사진 추가 <small>(선택)</small>
          </button>
        )}
        <input ref={coverInput} type="file" accept="image/*" hidden onChange={uploadCover} />
      </div>

      <div className="write__paper">
        <textarea
          ref={titleRef}
          className="write__title"
          rows={1}
          placeholder="제목을 입력하세요"
          value={title}
          onChange={(e) => touch(setTitle)(e.target.value)}
        />
        <input
          className="write__subtitle"
          placeholder="부제를 입력하세요 (선택)"
          value={subtitle}
          onChange={(e) => touch(setSubtitle)(e.target.value)}
        />

        <div className="write__fields">
          <div className="segmented" role="radiogroup" aria-label="형식">
            {Object.entries(KINDS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={kind === key}
                className={kind === key ? 'is-active' : ''}
                onClick={() => touch(setKind)(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <TagInput tags={tags} onChange={touch(setTags)} />
        </div>

        <Editor content={content} onChange={touch(setContent)} onUpload={(f) => store.uploadFile(f)} />
      </div>
    </div>
  )
}
