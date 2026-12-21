import { useEffect, useRef, useState } from 'react'
import { store } from '../lib/store'
import { useAuth } from '../lib/auth'
import { useProfile } from '../lib/profile'
import { usePageTitle } from '../lib/usePageTitle'
import Avatar from '../components/Avatar'
import PasswordForm from '../components/PasswordForm'
import { MAX_UPLOAD_MB } from '../config'

// 프로필 사진으로 쓸 수 있는 형식 (SVG처럼 코드를 숨길 수 있는 형식은 제외)
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif']
const AVATAR_MAX_MB = 5 // 프로필 사진은 작게 보여서 5MB면 충분해요
const NAME_MAX = 40 // schema.sql의 display_name 길이 제한과 같게

// 로그인한 주인만 들어오는 화면: 이름과 프로필 사진 바꾸기
export default function Profile() {
  const { showFlash } = useAuth()
  const profile = useProfile()
  const fileInput = useRef(null)
  const [name, setName] = useState(profile.name)
  const [avatar, setAvatar] = useState(profile.avatar)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  usePageTitle('프로필')

  // 프로필을 늦게 불러온 경우 입력칸 채우기
  useEffect(() => {
    if (!profile.loaded) return
    setName(profile.name)
    setAvatar(profile.avatar)
  }, [profile.loaded]) // eslint-disable-line react-hooks/exhaustive-deps

  async function pickPhoto(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    if (!IMAGE_TYPES.includes(file.type)) return setError('사진(JPG·PNG·GIF·WebP·AVIF) 파일만 쓸 수 있어요.')
    if (file.size > Math.min(AVATAR_MAX_MB, MAX_UPLOAD_MB) * 1024 * 1024) return setError(`${AVATAR_MAX_MB}MB 이하 사진만 쓸 수 있어요.`)
    setBusy('upload')
    try {
      setAvatar(await store.uploadFile(file))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  async function save(e) {
    e.preventDefault()
    const clean = name.trim()
    if (!clean) return setError('이름을 입력해 주세요.')
    setBusy('save')
    setError('')
    try {
      const row = await store.saveProfile({ display_name: clean, avatar_url: avatar })
      profile.update(row)
      showFlash('프로필을 저장했어요.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="container auth">
      <p className="label" style={{ marginBottom: 14 }}>프로필</p>
      <h1 className="auth__title auth__title--long">Profile</h1>
      <p className="auth__desc">여기서 바꾼 이름과 사진은 글 화면의 작성자와 소개 화면에 보여요.</p>

      <form onSubmit={save} className="auth__form">
        <div className="profile-photo">
          <Avatar name={name || profile.name} src={avatar} size="lg" />
          <div className="profile-photo__actions">
            <button type="button" className="btn btn--sm" onClick={() => fileInput.current.click()} disabled={!!busy}>
              {busy === 'upload' ? '올리는 중…' : avatar ? '사진 바꾸기' : '사진 올리기'}
            </button>
            {avatar && (
              <button type="button" className="btn btn--sm" onClick={() => setAvatar('')} disabled={!!busy}>
                사진 지우기
              </button>
            )}
          </div>
          <input ref={fileInput} type="file" accept={IMAGE_TYPES.join(',')} hidden onChange={pickPhoto} />
        </div>

        <label>
          이름
          <input type="text" required maxLength={NAME_MAX} value={name} onChange={(e) => setName(e.target.value)} />
        </label>

        {error && <p className="notice notice--error">{error}</p>}
        <button type="submit" className="btn btn--dark btn--block" disabled={!!busy}>
          {busy === 'save' ? '저장 중…' : '저장'}
        </button>
      </form>

      {/* 비밀번호 바꾸기 (로그인한 상태라 메일 없이 바로 바꿀 수 있어요) */}
      <section className="auth__section">
        <p className="label">비밀번호</p>
        <PasswordForm onDone={() => showFlash('비밀번호를 바꿨어요. 다음 로그인부터 새 비밀번호를 쓰세요.')} />
      </section>
    </div>
  )
}
