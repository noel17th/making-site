import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        storyboard: resolve(__dirname, 'storyboard/index.html'),
        support: resolve(__dirname, 'support/index.html'),
      }
    }
  }
})
