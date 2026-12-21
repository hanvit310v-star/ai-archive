import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { store } from './store'

const AuthContext = createContext({ session: null, loading: true })

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [flash, setFlash] = useState('')
  const timer = useRef(null)

  useEffect(() => {
    // 저장된 로그인 정보가 아직 유효한지(삭제·만료된 계정이 아닌지) 확인한 뒤 반영
    store.getSession().then((s) => {
      setSession(s)
      setLoading(false)
    })
    return store.onAuthChange((s) => setSession(s))
  }, [])

  // 화면 아래에 잠깐 뜨는 알림
  const showFlash = useCallback((msg) => {
    setFlash(msg)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setFlash(''), 2600)
  }, [])

  return <AuthContext.Provider value={{ session, loading, flash, showFlash }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}

// 로그아웃: 로그인 정보를 지우고 홈으로 이동 + 알림
export function useLogout() {
  const navigate = useNavigate()
  const { showFlash } = useAuth()
  return async () => {
    await store.signOut()
    // 이 브라우저에 남아 있던 글쓰기 자동 백업도 지우기 (공용 컴퓨터에서 초안이 남지 않게)
    Object.keys(localStorage)
      .filter((k) => k.startsWith('ai-archive:backup:'))
      .forEach((k) => localStorage.removeItem(k))
    navigate('/', { replace: true })
    showFlash('로그아웃했어요. 발행한 글은 계속 공개되고, 초안은 숨겨져요.')
  }
}

// 로그인한 사람만 들어갈 수 있는 화면을 감싸는 상자
export function RequireAuth({ children }) {
  const { session, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="page-loading">불러오는 중…</div>
  if (!session) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  return children
}

// 로그인 뒤 돌아갈 주소는 이 사이트 안의 주소만 허용 (다른 사이트로 튕기는 것 방지)
export function safeNext(next) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/'
}
