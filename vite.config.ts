import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import esa from '@alicloud-esa/sveltekit';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      tracing: { server: true },
      alias: {
        $lib: 'src/lib',
      },
      adapter: esa({
        isr: {
          routes: {
            '/isr-route': {
              maxAge: 10,
              swr: 60,
              tags: ['isr-route-demo'],
            },
            '/revalidate/beta': {
              maxAge: 60,
              swr: 120,
              tags: ['rev-shared', 'rev-group-b', 'rev-item-beta'],
            },
          },
        },
        headers: [
          {
            source: '/api/:path*',
            headers: {
              'x-esa-template': 'sveltekit-hybrid',
            },
          },
        ],
      }),
    }),
  ],
});
