import { useState } from 'react'
import { Link } from 'react-router'
import { store, isDemo } from '../lib/store'
import { usePageTitle } from '../lib/usePageTitle'

// 비밀번호 찾기: 계정 이메일을 넣으면 재설정 링크를 메일로 보내요.
// 보안: 그 이메일이 등록돼 있는지 여부는 알려 주지 않아요 (누가 관리자 이메일을 알아내지 못하게).
export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  usePageTitle('비밀번호 찾기')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await store.requestPasswordReset(email.trim())
      setSent(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container auth">
      <p className="label" style={{ marginBottom: 14 }}>비밀번호 찾기</p>
      <h1 className="auth__title auth__title--long">Reset</h1>
      {sent ? (
        <>
          <p className="auth__desc">
            등록된 이메일이라면 <strong>비밀번호 재설정 링크</strong>를 보냈어요.
            <br />
            메일함(안 보이면 스팸함)에서 링크를 누르면 새 비밀번호를 정하는 화면이 열려요. 링크는 한 번만, 짧은 시간 동안만 쓸 수 있어요.
            {isDemo && (
              <>
                <br />
                (체험 모드라 실제 메일은 가지 않아요.)
              </>
            )}
          </p>
          <Link to="/login" className="btn btn--block">
            로그인으로 돌아가기
          </Link>
        </>
      ) : (
        <form onSubmit={submit} className="auth__form">
          <p className="auth__desc" style={{ margin: 0 }}>
            계정에 등록한 이메일을 넣으면 비밀번호를 다시 정할 수 있는 링크를 보내 드려요.
          </p>
          <label>
            이메일
            <input type="email" required autoComplete="email" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          {error && <p className="notice notice--error">{error}</p>}
          <button type="submit" className="btn btn--dark btn--block" disabled={busy}>
            {busy ? '보내는 중…' : '재설정 링크 받기'}
          </button>
          <div className="auth__links">
            <Link to="/login">로그인으로 돌아가기</Link>
          </div>
        </form>
      )}
    </div>
  )
}
