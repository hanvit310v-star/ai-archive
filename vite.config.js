import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: GitHub Pages 주소의 뒷부분(저장소 이름)과 같아야 해요.
// 저장소 이름을 바꾸면 여기도 '/새이름/' 으로 바꿔 주세요.
export default defineConfig({
  base: '/ai-archive/',
  plugins: [react()],
})
