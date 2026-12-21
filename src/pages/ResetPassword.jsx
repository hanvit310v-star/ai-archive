import { Link, useNavigate } from 'react-router'
import { useAuth } from '../lib/auth'
import { usePageTitle } from '../lib/usePageTitle'
import PasswordForm from '../components/PasswordForm'

// 메일의 재설정 링크를 누르면 오는 화면.
// 링크 안에 들어 있는 일회용 표(토큰)로 잠깐 로그인된 상태가 되고, 여기서 새 비밀번호를 정해요.
export default function ResetPassword() {
  const { session, loading, showFlash } = useAuth()
  const navigate = useNavigate()
  usePageTitle('새 비밀번호')

  if (loading) return <div className="page-loading">링크 확인 중…</div>

  return (
    <div className="container auth">
      <p className="label" style={{ marginBottom: 14 }}>새 비밀번호</p>
      <h1 className="auth__title auth__title--long">Reset</h1>
      {session ? (
        <>
          <p className="auth__desc">새로 쓸 비밀번호를 정해 주세요. 바꾸면 바로 그 비밀번호로 로그인돼요.</p>
          <PasswordForm
            dark
            submitLabel="새 비밀번호 저장"
            onDone={() => {
              navigate('/', { replace: true })
              showFlash('비밀번호를 바꿨어요.')
            }}
          />
        </>
      ) : (
        <>
          <p className="auth__desc">링크가 만료됐거나 이미 사용된 링크예요. 비밀번호 찾기를 다시 해 주세요.</p>
          <Link to="/forgot-password" className="btn btn--dark btn--block">
            비밀번호 찾기 다시 하기
          </Link>
        </>
      )}
    </div>
  )
}
