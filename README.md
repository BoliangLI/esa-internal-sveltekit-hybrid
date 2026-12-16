# ESA SvelteKit Hybrid Rendering Template

Full-stack hybrid rendering reference template built with **SvelteKit 3.5**, **Svelte 5**, **Tailwind CSS v4**, and **`@alicloud-esa/sveltekit`** for Alibaba Cloud ESA Pages & PCG.

## Routes

| Route | Mode | Mechanism |
| --- | --- | --- |
| `/` | SSG | `export const prerender = true` overview + quick `/api/time` probe |
| `/ssg` | SSG | Build-time prerendered HTML & `/__data.json` emitted into `.pcg/output/assets` |
| `/isr` | ISR (Route) | `export const config = { isr: { expiration: 10, swr: 60, tags: ['isr-demo'] } }` + live cache headers inspector |
| `/isr-route` | ISR (Adapter) | Centralized `esa({ isr: { routes: { '/isr-route': { maxAge: 10, swr: 60, tags: ['isr-route-demo'] } } } })` + live cache headers inspector |
| `/ssr` | SSR | Per-request `+page.server.ts` with headers, `?name=` query reflection & `event.platform.esa` |
| `/streaming` | Streaming | Unawaited nested Promises streamed into Svelte `{#await}` blocks |
| `/api-demo` | API | `GET /api/time` and `POST /api/echo` (`+server.ts`) with custom `x-esa-template` header rule |
| `/actions` | Actions | SvelteKit Form Actions (`use:enhance`, CSRF origin check, `HttpOnly` cookie persistence) |
| `/library/atlas`, `/library/luna` | Nested routes + hooks | A shared layout and `[book]` route display the visit ID from the server hook. Compare it with the `x-sveltekit-visit` response header. |
| `/csr` | Client rendering | Page-level `ssr = false` renders the interactive counter in the browser. |
| `/observability` | Native tracing | Inspect `event.tracing.enabled`, `root` and `current` from a fresh server load. Each span shows its recording state and valid OpenTelemetry IDs when available. |

The example registers the OpenTelemetry Node SDK through `src/instrumentation.server.ts`. Open `/observability` to check that both spans are recording and share a trace ID. Completed spans are printed to the server terminal.

## Local Build & Preview

```bash
npm install
pcg build
pcg serve --port 3004
```

## Refresh `/revalidate`

The page has a 60-second TTL and one application tag, `revalidate-demo`.
Each method has its own card with **Refresh by URL** and **Refresh by Tag**.
ISR probes, page checks and refresh requests use `credentials: 'same-origin'`
so the browser can send the site's access cookies.
While visible, the page checks the same URL on load and every
2 seconds. It checks immediately when you return to the tab. Manual refresh
pauses idle polling and checks the generation ID every 1.5 seconds up to 12 times.
**Age** shows the latest response header in seconds, or `—` if absent.
The active card shows the old and new generation IDs when they differ.

Each button also samples two read-only pages before and after the request.
Compare generation IDs within one 60-second cache window. Natural expiry can
also change an ID. A dash or an unavailable result is not a cache hit.

| Page | Cache-Tag | Refresh by URL | Refresh by Tag |
| --- | --- | --- | --- |
| `/revalidate` | `revalidate-demo` | changes | changes |
| `/revalidate-shared` | `revalidate-demo` | unchanged | changes |
| `/revalidate-control` | `revalidate-control` | unchanged | unchanged |


- **@alicloud-esa/functions** calls `revalidateByPath('/revalidate')` or
  `revalidateByTag('revalidate-demo')` on the server. This public demo only
  accepts these two operations. Protect this endpoint before production use.
- **Webhook** prefills the editable header with `local-purge-token`. This value
  is public. Use it for `ESA_REVALIDATE_TOKEN` only on isolated demos where
  visitors may purge caches. Keep production tokens out of browser code.
  To test with curl, set `ORIGIN` and `ESA_REVALIDATE_TOKEN` in your shell.

```sh
curl -X POST "$ORIGIN/__esa_revalidate" -H "x-revalidate-token: $ESA_REVALIDATE_TOKEN" -H 'Content-Type: application/json' -d '{"paths":["/revalidate"]}'
curl -X POST "$ORIGIN/__esa_revalidate" -H "x-revalidate-token: $ESA_REVALIDATE_TOKEN" -H 'Content-Type: application/json' -d '{"tags":["revalidate-demo"]}'
```
