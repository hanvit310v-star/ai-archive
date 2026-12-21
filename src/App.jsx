import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router'
import Header from './components/Header'
import DemoBanner from './components/DemoBanner'
import { RequireAuth, useAuth } from './lib/auth'
import Home from './pages/Home'
import Post from './pages/Post'
import Drafts from './pages/Drafts'
import Search from './pages/Search'
import Series from './pages/Series'
import About from './pages/About'
import Login from './pages/Login'
import Profile from './pages/Profile'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import NotFound from './pages/NotFound'

// 글쓰기 화면(편집기)은 용량이 커서, 필요할 때만 불러와요
const Write = lazy(() => import('./pages/Write'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

// 키보드 단축키: '/' 를 누르면 검색 화면으로 (글 입력 중에는 무시)
function Shortcuts() {
  const navigate = useNavigate()
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return
      if (t.closest?.('input, textarea, [contenteditable="true"]')) return
      e.preventDefault()
      navigate('/search')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])
  return null
}

// 로그인·로그아웃 같은 알림을 화면 아래에 잠깐 보여 주기
function Flash() {
  const { flash } = useAuth()
  if (!flash) return null
  return (
    <div className="flash" role="status">
      {flash}
    </div>
  )
}

export default function App() {
  const { pathname } = useLocation()
  const isWriting = pathname.startsWith('/write')

  return (
    <>
      <ScrollToTop />
      <Shortcuts />
      <DemoBanner />
      {!isWriting && <Header />}
      <main className={isWriting ? 'main main--write' : 'main'}>
        <Suspense fallback={<div className="page-loading">불러오는 중…</div>}>
        <div className="page" key={isWriting ? "write" : pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/post/:id" element={<Post />} />
          <Route path="/search" element={<Search />} />
          <Route path="/series" element={<Series />} />
          <Route path="/series/:name" element={<Series />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/write" element={<RequireAuth><Write /></RequireAuth>} />
          <Route path="/write/:id" element={<RequireAuth><Write /></RequireAuth>} />
          <Route path="/drafts" element={<RequireAuth><Drafts /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </div>
        </Suspense>
      </main>
      <Flash />
    </>
  )
}
