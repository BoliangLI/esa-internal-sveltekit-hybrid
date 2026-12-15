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
The page checks the same URL without cookies on load and during refresh.
**Age** shows the latest response header in seconds, or `—` if absent.
The active card shows the old and new generation IDs when they differ.

- **@alicloud-esa/functions** calls `revalidateByPath('/revalidate')` or
  `revalidateByTag('revalidate-demo')` on the server. This public demo only
  accepts these two operations. Protect this endpoint before production use.
- **Webhook** requires a server-side `ESA_REVALIDATE_TOKEN`. Enter it only
  on a trusted deployment over HTTPS. To call from a trusted process, set
  `ORIGIN` to the site origin and run either command below.

```sh
curl -X POST "$ORIGIN/__esa_revalidate" -H "x-revalidate-token: $ESA_REVALIDATE_TOKEN" -H 'Content-Type: application/json' -d '{"paths":["/revalidate"]}'
curl -X POST "$ORIGIN/__esa_revalidate" -H "x-revalidate-token: $ESA_REVALIDATE_TOKEN" -H 'Content-Type: application/json' -d '{"tags":["revalidate-demo"]}'
```
