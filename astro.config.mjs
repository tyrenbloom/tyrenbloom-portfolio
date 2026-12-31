import { defineConfig } from 'astro/config';

export default defineConfig({
  publicDir: 'site-public',
  output: 'static',
  trailingSlash: 'always'
});
