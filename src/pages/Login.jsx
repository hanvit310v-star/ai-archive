import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { store, isDemo } from '../lib/store'
import { useAuth, safeNext } from '../lib/auth'
import { usePageTitle } from '../lib/usePageTitle'
import { LOGIN_DOMAIN } from '../config'

export default function Login() {
  const { session, showFlash } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const next = safeNext(params.get('next'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showIdHint, setShowIdHint] = useState(false)
  usePageTitle('로그인')

  if (session) return <Navigate to={next} replace />

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const id = email.trim()
      // '@' 없이 쓰면 예전 방식(아이디@ai-archive.local)으로 시도해요
      await store.signIn(id.includes('@') ? id : `${id}@${LOGIN_DOMAIN}`, password)
      navigate(next, { replace: true })
      showFlash('로그인했어요.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container auth">
      <p className="label" style={{ marginBottom: 14 }}>로그인</p>
      <h1 className="auth__title">Sign in</h1>
      {isDemo ? (
        <>
          <p className="auth__desc">
            지금은 <strong>체험 모드</strong>예요. 아래 버튼을 누르면 바로 글쓰기를 체험할 수 있어요.
            <br />
            Supabase를 연결하면 이 자리에 이메일·비밀번호 로그인이 나타나요.
          </p>
          <button type="button" className="btn btn--dark btn--block" onClick={submit}>
            체험 모드로 시작하기
          </button>
        </>
      ) : (
        <form onSubmit={submit} className="auth__form">
          <p className="auth__desc">글쓰기는 아카이브 주인만 할 수 있어요.</p>
          <label>
            아이디 (이메일)
            <input type="text" inputMode="email" required autoComplete="username" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            비밀번호
            <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="notice notice--error">{error}</p>}
          <button type="submit" className="btn btn--dark btn--block" disabled={busy}>
            {busy ? '로그인 중…' : '로그인'}
          </button>
          <div className="auth__links">
            <button type="button" onClick={() => setShowIdHint((v) => !v)} aria-expanded={showIdHint}>
              아이디 찾기
            </button>
            <span aria-hidden="true">·</span>
            <Link to="/forgot-password">비밀번호 찾기</Link>
          </div>
          {showIdHint && (
            // 보안: 관리자 아이디(이메일)를 화면에 직접 보여 주지 않고 찾는 방법만 알려 줘요
            <p className="auth__hint" role="status">
              아이디는 <strong>계정에 등록한 이메일 주소</strong>예요. 기억나지 않으면 메일함에서 이 사이트가 보낸
              메일(비밀번호 재설정 등)을 찾아보거나, Supabase 대시보드 › Authentication › Users에서 확인할 수 있어요.
            </p>
          )}
        </form>
      )}
    </div>
  )
}
