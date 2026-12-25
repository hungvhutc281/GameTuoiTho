import { defineConfig } from 'vite';

// base './' để thư mục dist chạy được ở bất kỳ đường dẫn nào.
export default defineConfig({
  base: './',
  build: { target: 'es2020', assetsInlineLimit: 2048 },
});
