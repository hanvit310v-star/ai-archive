import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// 보안 정책(CSP): 이 사이트가 코드·사진·글꼴·영상을 '어디서' 불러와도 되는지 정한 허용 목록이에요.
// 목록에 없는 곳의 코드는 브라우저가 실행하지 않아서, 누가 나쁜 코드를 끼워 넣어도 막아 줘요.
// 배포용 파일(npm run build)에만 넣어요. 내 컴퓨터 미리보기(npm run dev)에는 넣지 않아요.
// ⚠️ 새 외부 서비스(글꼴, 영상 사이트 등)를 추가하면 아래 목록에도 그 주소를 넣어야 화면에 나와요.
function securityHeaders(supabaseUrl) {
  let supa = ''
  try {
    const u = new URL(supabaseUrl)
    supa = `${u.origin} wss://${u.host}`
  } catch {
    /* 체험 모드: Supabase 주소 없음 */
  }
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net",
    "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: blob: https:",
    `connect-src 'self' ${supa}`.trim(),
    'frame-src https://www.youtube.com https://www.youtube-nocookie.com',
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ')

  return {
    name: 'security-headers',
    apply: 'build',
    transformIndexHtml(html) {
      const tags =
        `\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />` +
        // 다른 사이트로 이동할 때 이 사이트의 전체 주소 대신 도메인만 알려 주기
        '\n    <meta name="referrer" content="strict-origin-when-cross-origin" />'
      // 글자 인코딩 선언(charset) 바로 뒤, 다른 모든 태그보다 앞에 넣어요
      return html.replace(/<meta charset="UTF-8" \/>/, (m) => m + tags)
    },
  }
}

// base: GitHub Pages 주소의 뒷부분(저장소 이름)과 같아야 해요.
// 저장소 이름을 바꾸면 여기도 '/새이름/' 으로 바꿔 주세요.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    base: '/ai-archive/',
    plugins: [react(), securityHeaders(env.VITE_SUPABASE_URL)],
  }
})
