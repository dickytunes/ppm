import { defineConfig } from 'astro/config';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import tailwindConfig from './tailwind.config.mjs';

// Use the project URL locally and the configured Pages domain in CI.
const pages = new URL(process.env.PAGES_URL || 'https://dickytunes.github.io/ppm');
export default defineConfig({
  output: 'static',
  site: pages.origin,
  base: pages.pathname,
  vite: {
    css: {
      postcss: {
        plugins: [tailwindcss(tailwindConfig), autoprefixer()],
      },
    },
  },
});
