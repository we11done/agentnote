// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// 커스텀 도메인을 붙이면 site를 도메인으로, base를 '/'로 바꾸세요.
export default defineConfig({
  site: 'https://we11done.github.io',
  base: '/agentnote',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [sitemap()],
});
