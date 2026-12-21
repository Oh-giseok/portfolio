/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // 파일 시스템 모듈 캐시가 소스 수정 뒤 꼬여 모든 테스트가 "no tests"로 실패하는 일이 반복되어 끈다.
    // (Vitest 5.1.2, 오류: Cannot read properties of undefined (reading 'config'))
    fsModuleCache: false,
  },
})
