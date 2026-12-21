import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { KINDS, MAX_UPLOAD_MB } from '../config'
import { store, isDemo } from '../lib/store'
import { formatTime, htmlToPlain, makeExcerpt } from '../lib/text'
import { usePageTitle } from '../lib/usePageTitle'
import Editor from '../components/editor/Editor'
import TagInput from '../components/TagInput'
import { safeUrl } from '../lib/posts'

export default function Write() {
  const { id } = useParams()
  const navigate = useNavigate()
  const coverInput = useRef(null)
  const titleRef = useRef(null)
  const [params] = useSearchParams()

  const [loaded, setLoaded] = useState(!id)
  const [status, setStatus] = useState('draft')
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [kind, setKind] = useState(KINDS[params.get('kind')] ? params.get('kind') : 'article')
  const [linkUrl, setLinkUrl] = useState('')
  const [series, setSeries] = useState('')
  const [seriesNames, setSeriesNames] = useState([]) // 이미 있는 시리즈 이름 (골라 쓰기)
  const [tags, setTags] = useState([])
  const [cover, setCover] = useState('')
  const [content, setContent] = useState('')
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [backup, setBackup] = useState(null) // 저장 안 하고 남아 있던 내용
  const [editorKey, setEditorKey] = useState(0) // 본문을 통째로 바꿀 때 편집기를 새로 그리기 위한 값
  usePageTitle(id ? '글 수정' : '새 글')

  // 쓰던 내용을 이 브라우저에 자동 백업 (로그인이 풀리거나 창이 닫혀도 잃지 않게)
  const backupKey = `ai-archive:backup:${id || 'new'}`
  const readBackup = () => {
    try {
      return JSON.parse(localStorage.getItem(backupKey) || 'null')
    } catch {
      return null
    }
  }
  const clearBackups = () => {
    localStorage.removeItem(backupKey)
    localStorage.removeItem('ai-archive:backup:new')
  }

  function applyFields(p) {
    setTitle(p.title || '')
    setSubtitle(p.subtitle || '')
    setKind(p.kind || 'article')
    setLinkUrl(p.link_url || '')
    setSeries(p.series || '')
    setTags(p.tags || [])
    setCover(p.cover_url || '')
    setContent(p.content || '')
  }

  // 수정할 글 불러오기 + 백업이 더 최신이면 알려 주기
  useEffect(() => {
    const b = readBackup()
    if (!id) {
      if (b && (b.title || b.content)) setBackup(b)
      return
    }
    store.getPost(id).then((p) => {
      if (!p) {
        setMessage('글을 찾을 수 없어요.')
        setLoaded(true)
        return
      }
      setStatus(p.status)
      applyFields(p)
      if (b && b.savedAt > (p.updated_at || '')) setBackup(b)
      setLoaded(true)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  // 변경 사항이 있으면 1초 뒤 자동 백업
  useEffect(() => {
    if (!dirty) return
    const t = setTimeout(() => {
      try {
        localStorage.setItem(
          backupKey,
          JSON.stringify({ title, subtitle, kind, link_url: linkUrl, series, tags, cover_url: cover, content, savedAt: new Date().toISOString() }),
        )
      } catch {
        /* 저장 공간이 부족하면 백업만 건너뜀 */
      }
    }, 1000)
    return () => clearTimeout(t)
  }, [dirty, title, subtitle, kind, linkUrl, series, tags, cover, content, backupKey])

  function restoreBackup() {
    applyFields(backup)
    setEditorKey((k) => k + 1)
    setDirty(true)
    setBackup(null)
  }

  function discardBackup() {
    localStorage.removeItem(backupKey)
    setBackup(null)
  }

  // 시리즈 이름 후보 불러오기 (발행 글 + 초안)
  useEffect(() => {
    Promise.all([store.listPosts(), store.listPosts({ status: 'draft' })])
      .then(([a, b]) => setSeriesNames([...new Set([...a, ...b].map((p) => p.series).filter(Boolean))]))
      .catch(() => {})
  }, [])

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

  // 커버 사진 저장 — 파일 선택과 붙여넣기(클립보드)가 함께 사용
  async function saveCoverFile(file) {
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

  function uploadCover(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    saveCoverFile(file)
  }

  // 붙여넣기: 클립보드에 사진이 있고, 글자 입력칸·본문 편집기에 커서가 없을 때만 커버로 넣는다
  const saveCoverRef = useRef(saveCoverFile)
  saveCoverRef.current = saveCoverFile
  useEffect(() => {
    function onPaste(e) {
      const t = e.target
      if (t instanceof HTMLElement && (t.closest('input, textarea, select') || t.isContentEditable)) return
      const item = [...(e.clipboardData?.items || [])].find((i) => i.kind === 'file' && i.type.startsWith('image/'))
      const file = item?.getAsFile()
      if (!file) return
      e.preventDefault()
      saveCoverRef.current(file)
    }
    document.addEventListener('paste', onPaste)
    return () => document.removeEventListener('paste', onPaste)
  }, [])

  async function save(nextStatus) {
    if (!title.trim()) {
      setMessage('제목을 입력해 주세요.')
      titleRef.current?.focus()
      return
    }
    if (kind === 'link' && !safeUrl(linkUrl)) {
      setMessage('링크 주소를 https:// 로 시작하게 입력해 주세요.')
      return
    }
    setSaving(true)
    setMessage('저장하는 중…')
    const plain = htmlToPlain(content)
    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim(),
      kind,
      link_url: kind === 'link' ? safeUrl(linkUrl) : null,
      series: series.trim() || null,
      tags,
      cover_url: cover || null,
      content,
      excerpt: makeExcerpt(plain),
      plain_text: [title, subtitle, series, tags.join(' '), kind === 'link' ? linkUrl : '', plain].join('\n'),
      status: nextStatus,
    }
    try {
      const saved = await store.savePost(id, payload)
      clearBackups()
      setDirty(false)
      setStatus(nextStatus)
      if (nextStatus === 'published') {
        navigate(`/post/${saved.id}`)
      } else {
        if (!id) navigate(`/write/${saved.id}`, { replace: true })
        setMessage(`임시저장했어요 · ${formatTime()}`)
      }
    } catch (err) {
      setMessage(`${err.message} (쓰던 내용은 이 브라우저에 백업돼 있어요)`)
    } finally {
      setSaving(false)
    }
  }

  const isPublished = status === 'published'

  // ⌘S / Ctrl+S 로 저장 (발행 글이면 수정 완료, 아니면 임시저장)
  const saveRef = useRef(save)
  saveRef.current = () => save(isPublished ? 'published' : 'draft')
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        saveRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!loaded) return <div className="page-loading">불러오는 중…</div>

  return (
    <div className="write">
      <div className="write-bar">
        <Link to={id ? `/post/${id}` : '/'} className="text-btn" onClick={(e) => {
            if (!dirty) return
            if (confirm('저장하지 않은 내용이 사라져요. 나갈까요?')) localStorage.removeItem(backupKey)
            else e.preventDefault()
          }}>
          ← 나가기
        </Link>
        <span className="write-bar__msg" role="status">
          {message || (dirty ? <>저장되지 않은 변경 사항 · <kbd>⌘S</kbd> 저장</> : isDemo ? '체험 모드 · 이 브라우저에만 저장돼요' : <><kbd>⌘S</kbd> 로 저장할 수 있어요</>)}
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

      {backup && (
        <div className="backup-bar" role="alert">
          <span>저장하지 않은 내용이 이 브라우저에 남아 있어요 ({new Date(backup.savedAt).toLocaleString('ko-KR')}).</span>
          <button type="button" className="btn btn--sm btn--dark" onClick={restoreBackup}>불러오기</button>
          <button type="button" className="btn btn--sm" onClick={discardBackup}>버리기</button>
        </div>
      )}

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
            커버 사진 추가 <small>(선택 · 사진을 복사해 붙여넣기도 돼요)</small>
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
          <div className="write__field">
          <span>형식</span>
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
          </div>
          {kind === 'link' && (
            <label className="write__field">
              <span>주소</span>
              <input className="plain" type="url" inputMode="url" placeholder="https:// 기사·영상 주소를 붙여 넣으세요 (유튜브면 영상이 바로 보여요)" value={linkUrl} onChange={(e) => touch(setLinkUrl)(e.target.value)} />
            </label>
          )}
          <label className="write__field">
            <span>시리즈</span>
            <input className="plain" list="series-names" placeholder="선택 · 같은 이름끼리 순서대로 묶여요" value={series} onChange={(e) => touch(setSeries)(e.target.value)} />
            <datalist id="series-names">
              {seriesNames.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </label>
          <div className="write__field">
            <span>태그</span>
            <TagInput tags={tags} onChange={touch(setTags)} />
          </div>
        </div>

        <Editor key={editorKey} content={content} onChange={touch(setContent)} onUpload={(f) => store.uploadFile(f)} />
      </div>
    </div>
  )
}
