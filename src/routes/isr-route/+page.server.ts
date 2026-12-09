import { randomUUID } from 'node:crypto';

// No `export const config = { isr }` here — caching for `/isr-route` is declared
// centrally in `vite.config.ts` via `adapter: esa({ isr: { routes: ... } })`.
export function load() {
  return {
    generatedAt: new Date().toISOString(),
    generationId: randomUUID().slice(0, 8),
    ttlSeconds: 10,
    swrSeconds: 60,
    tag: 'isr-route-demo',
  };
}
