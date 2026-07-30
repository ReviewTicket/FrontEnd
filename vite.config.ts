import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // /api 요청을 백엔드로 넘긴다. 같은 출처처럼 보이므로 CORS 가 필요 없다.
    // 팀 공용 서버(Tailscale)를 쓰려면 이 주소를 공용 서버 주소로 바꾼다.
    // 공용 서버 주소는 팀 노션(기술 스택 → BackEnd) 참고.
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
