import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { brand } from './src/brand.ts'
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'brand',
      transformIndexHtml(html) {
        return html.replaceAll('__BRAND__', brand.name).replaceAll('__THEME__', brand.colors.wine)
      },
    },
  ],
  test: { include: ['tests/unit/**/*.test.ts'] },
  build: { target: ['es2022', 'safari16.4'] },
})
