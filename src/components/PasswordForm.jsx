import { useState } from 'react'
import { store } from '../lib/store'

export const PASSWORD_MIN = 8 // 너무 짧은 비밀번호는 받지 않아요

// 새 비밀번호 두 번 입력 → 바꾸기. 재설정 화면과 프로필 화면에서 같이 써요.
// dark: 화면의 주 버튼이면 true (진한 버튼은 화면당 1~2개만)
export default function PasswordForm({ onDone, submitLabel = '비밀번호 바꾸기', dark = false }) {
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (pw.length < PASSWORD_MIN) return setError(`비밀번호는 ${PASSWORD_MIN}자 이상으로 정해 주세요.`)
    if (pw !== pw2) return setError('두 칸에 같은 비밀번호를 넣어 주세요.')
    setBusy(true)
    try {
      await store.updatePassword(pw)
      setPw('')
      setPw2('')
      onDone?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="auth__form">
      <label>
        새 비밀번호 ({PASSWORD_MIN}자 이상)
        <input type="password" required autoComplete="new-password" minLength={PASSWORD_MIN} value={pw} onChange={(e) => setPw(e.target.value)} />
      </label>
      <label>
        새 비밀번호 확인
        <input type="password" required autoComplete="new-password" minLength={PASSWORD_MIN} value={pw2} onChange={(e) => setPw2(e.target.value)} />
      </label>
      {error && <p className="notice notice--error">{error}</p>}
      <button type="submit" className={`btn btn--block${dark ? ' btn--dark' : ''}`} disabled={busy}>
        {busy ? '바꾸는 중…' : submitLabel}
      </button>
    </form>
  )
}
