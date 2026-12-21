import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { AuthProvider } from './lib/auth'
import { ProfileProvider } from './lib/profile'
import App from './App'
import './styles.css'

// 다른 사이트가 이 사이트를 틀(iframe) 안에 몰래 넣고, 투명하게 덮어 클릭을 유도하는 공격(클릭재킹) 방지.
// GitHub Pages는 이를 막는 서버 설정을 못 하므로, 틀 안에서 열리면 화면 대신 '새 창으로 열기' 안내만 보여요.
const framed = (() => {
  try {
    return window.top !== window.self
  } catch {
    return true
  }
})()

const root = createRoot(document.getElementById('root'))

if (framed) {
  root.render(
    <p style={{ padding: 24, fontSize: 16 }}>
      이 사이트는 다른 페이지 안에서 열 수 없어요.{' '}
      <a href={window.location.href} target="_blank" rel="noopener noreferrer">
        새 창에서 열기 ↗
      </a>
    </p>,
  )
} else {
  root.render(
    <StrictMode>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <AuthProvider>
          <ProfileProvider>
            <App />
          </ProfileProvider>
        </AuthProvider>
      </BrowserRouter>
    </StrictMode>,
  )
}
