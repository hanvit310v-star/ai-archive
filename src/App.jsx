import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import Header from './components/Header'
import Footer from './components/Footer'
import DemoBanner from './components/DemoBanner'
import { RequireAuth, useAuth } from './lib/auth'
import Home from './pages/Home'
import Post from './pages/Post'
import Drafts from './pages/Drafts'
import Search from './pages/Search'
import About from './pages/About'
import Login from './pages/Login'
import NotFound from './pages/NotFound'

// 글쓰기 화면(편집기)은 용량이 커서, 필요할 때만 불러와요
const Write = lazy(() => import('./pages/Write'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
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
      <DemoBanner />
      {!isWriting && <Header />}
      <main className={isWriting ? 'main main--write' : 'main'}>
        <Suspense fallback={<div className="page-loading">불러오는 중…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/post/:id" element={<Post />} />
          <Route path="/search" element={<Search />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/write" element={<RequireAuth><Write /></RequireAuth>} />
          <Route path="/write/:id" element={<RequireAuth><Write /></RequireAuth>} />
          <Route path="/drafts" element={<RequireAuth><Drafts /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </main>
      {!isWriting && <Footer />}
      <Flash />
    </>
  )
}
