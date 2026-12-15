<script lang="ts">
  import ElapsedClock from '$lib/components/ElapsedClock.svelte';
  import IsrHeadersInspector from '$lib/components/IsrHeadersInspector.svelte';
  import { i18n } from '$lib/i18n/locale.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  const isZh = $derived(i18n.current === 'zh');

  interface ActionRecord {
    id: number;
    label: string;
    endpoint: string;
    status: number;
    ok: boolean;
    latencyMs: number;
    at: string;
    payload: unknown;
  }

  interface MatrixNodeDef {
    id: string;
    label: string;
    url: string;
    kind: 'html' | 'json';
    tags: string;
  }

  interface MatrixSnapshot {
    status: number;
    generationId: string | null;
    cacheStatus: string | null;
    age: string | null;
    changed: boolean | null;
  }

  const MATRIX_NODES: MatrixNodeDef[] = [
    { id: 'hub', label: 'Hub Page', url: '/revalidate', kind: 'html', tags: 'revalidate-demo, rev-shared, rev-hub' },
    { id: 'alpha', label: 'Detail Alpha (config.isr)', url: '/revalidate/alpha', kind: 'html', tags: 'rev-shared, rev-group-a, rev-item-alpha, rev-qs' },
    { id: 'alpha-qs1', label: 'Alpha (?tab=summary)', url: '/revalidate/alpha?tab=summary&v=1', kind: 'html', tags: 'rev-shared, rev-group-a, rev-item-alpha, rev-qs' },
    { id: 'alpha-qs2', label: 'Alpha (?tab=detail)', url: '/revalidate/alpha?tab=detail&v=2', kind: 'html', tags: 'rev-shared, rev-group-a, rev-item-alpha, rev-qs' },
    { id: 'beta', label: 'Detail Beta (Adapter Route)', url: '/revalidate/beta', kind: 'html', tags: 'rev-shared, rev-group-b, rev-item-beta' },
    { id: 'control', label: 'Control Page', url: '/revalidate/control', kind: 'html', tags: 'rev-control (isolated)' },
    { id: 'feed-catalog', label: 'Feed Catalog', url: '/api/revalidate-feed/catalog', kind: 'json', tags: 'rev-shared, rev-group-a, rev-data' },
    { id: 'feed-pricing', label: 'Feed Pricing', url: '/api/revalidate-feed/pricing', kind: 'json', tags: 'rev-shared, rev-group-b, rev-data' },
    { id: 'feed-qs-cn', label: 'Feed Query (cn)', url: '/api/revalidate-feed/query?region=cn&v=1', kind: 'json', tags: 'rev-shared, rev-qs, rev-data' },
    { id: 'feed-qs-us', label: 'Feed Query (us)', url: '/api/revalidate-feed/query?region=us&v=2', kind: 'json', tags: 'rev-shared, rev-qs, rev-data' },
    { id: 'feed-control', label: 'Feed Control', url: '/api/revalidate-feed/control', kind: 'json', tags: 'rev-control (isolated)' },
  ];

  let token = $state('local-purge-token');
  let autoProbe = $state(true);
  let busyKey = $state<string | null>(null);
  let matrixProbing = $state(false);
  let matrix = $state<Record<string, MatrixSnapshot>>({});
  let logs = $state<ActionRecord[]>([]);
  const latest = $derived(logs[0] ?? null);

  async function probeAllNodes() {
    matrixProbing = true;
    try {
      const entries = await Promise.all(
        MATRIX_NODES.map(async (node) => {
          const res = await fetch(node.url, {
            method: 'GET',
            cache: 'no-store',
            credentials: 'omit',
          });
          const text = await res.text();
          let generationId: string | null = null;
          if (node.kind === 'json') {
            try {
              generationId = (JSON.parse(text) as { generationId?: string }).generationId ?? null;
            } catch {
              // ignore
            }
          } else {
            generationId = text.match(/data-isr-generation-id="([^"]+)"/)?.[1] ?? null;
          }
          const cacheStatus =
            [res.headers.get('x-site-cache-status'), res.headers.get('x-esa-cache')]
              .filter(Boolean)
              .join(' / ') || null;
          return [
            node.id,
            { status: res.status, generationId, cacheStatus, age: res.headers.get('age') },
          ] as const;
        })
      );
      const next: Record<string, MatrixSnapshot> = {};
      for (const [id, snap] of entries) {
        const old = matrix[id];
        const changed =
          old && old.generationId && snap.generationId
            ? old.generationId !== snap.generationId
            : null;
        next[id] = { ...snap, changed };
      }
      matrix = next;
    } finally {
      matrixProbing = false;
    }
  }

  async function triggerRevalidate(
    key: string,
    label: string,
    endpoint: string,
    body: Record<string, unknown>,
    extraHeaders: Record<string, string> = {}
  ) {
    busyKey = key;
    const start = performance.now();
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
          ...extraHeaders,
        },
        body: JSON.stringify(body),
      });
      const text = await res.text();
      let payload: unknown = text;
      try {
        payload = JSON.parse(text);
      } catch {
        // keep text
      }
      logs = [
        {
          id: (logs[0]?.id ?? 0) + 1,
          label,
          endpoint,
          status: res.status,
          ok: res.ok,
          latencyMs: Math.round(performance.now() - start),
          at: new Date().toISOString(),
          payload,
        },
        ...logs,
      ].slice(0, 12);
      if (res.ok && autoProbe) {
        window.dispatchEvent(new Event('esa-isr-probe'));
        void probeAllNodes();
      }
    } catch (err) {
      logs = [
        {
          id: (logs[0]?.id ?? 0) + 1,
          label,
          endpoint,
          status: 0,
          ok: false,
          latencyMs: Math.round(performance.now() - start),
          at: new Date().toISOString(),
          payload: { error: err instanceof Error ? err.message : String(err) },
        },
        ...logs,
      ].slice(0, 12);
    } finally {
      busyKey = null;
    }
  }
</script>

<svelte:head>
  <title>Revalidate · Complex Multi-Node ISR Matrix (SvelteKit)</title>
</svelte:head>

<div class="space-y-8">
  <nav class="flex flex-wrap items-center gap-2 rounded-sm border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-mono text-xs">
    <a href="/revalidate" class="rounded-xs border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--ink)] no-underline hover:border-[var(--accent)]">/revalidate (Hub)</a>
    <a href="/revalidate/alpha" class="rounded-xs border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--ink)] no-underline hover:border-[var(--accent)]">/revalidate/alpha (config.isr)</a>
    <a href="/revalidate/beta" class="rounded-xs border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--ink)] no-underline hover:border-[var(--accent)]">/revalidate/beta (Adapter Route)</a>
    <a href="/revalidate/control" class="rounded-xs border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--ink)] no-underline hover:border-[var(--accent)]">/revalidate/control (Control)</a>
  </nav>

  <header class="border-t-2 border-[var(--ink)] pt-5">
    <div class="flex flex-wrap items-center gap-2">
      <span class="rounded-xs border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-[11px] font-medium text-orange-800">
        ISR · 60s TTL · Complex Multi-Node Topology
      </span>
      <span class="font-mono text-xs text-[var(--ink-muted)]">
        shared: rev-shared · groups: rev-group-a / rev-group-b · control: rev-control
      </span>
    </div>
    <h1 class="mt-3 text-2xl font-semibold tracking-tight text-[var(--ink)]">
      {isZh ? '复杂多节点按需缓存刷新 (SvelteKit)' : 'Complex Multi-Node Revalidation (SvelteKit)'}
    </h1>
    <p class="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--ink-secondary)]">
      {isZh
        ? '混用路由级 config.isr 与适配器 esa({ isr.routes })，覆盖共享 Tag、/__data.json 伴随路由、缓存 +server.ts API、QueryString 变体、批量多 Tag/多 URL 刷新与对照组隔离。'
        : 'Mixes route-level config.isr and adapter esa({ isr.routes }), covering shared-tag fan-out, /__data.json companion routes, cached +server.ts APIs, QueryString variants, batch purges, and control isolation.'}
    </p>
  </header>

  <section
    class="grid gap-4 sm:grid-cols-3"
    data-isr-generated-at={data.generatedAt}
    data-isr-generation-id={data.generationId}
  >
    <div class="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
      <div class="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">Cached Snapshot (UTC)</div>
      <div class="mt-1.5 font-mono text-sm font-semibold text-[var(--ink)]">{data.generatedAt}</div>
    </div>
    <div class="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
      <div class="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">Generation ID</div>
      <div class="mt-1.5 font-mono text-sm font-semibold text-[var(--accent)]">{data.generationId}</div>
    </div>
    <div class="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
      <div class="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">Hub Cache-Tag</div>
      <div class="mt-1.5 font-mono text-xs font-semibold text-[var(--ink)]">{data.tag}</div>
    </div>
  </section>

  <ElapsedClock
    generatedAt={data.generatedAt}
    generationId={data.generationId}
    headingKey="isr.windowTitle"
    elapsedLabelKey="isr.elapsedAge"
    stateLabelKey="isr.cacheState"
    ttlSeconds={data.ttlSeconds}
  />

  <section class="rounded-sm border border-[var(--border)] bg-[var(--surface)]">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-3.5">
      <h2 class="m-0 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
        {isZh ? '多节点拓扑与刷新控制台' : 'Multi-Node Topology & Revalidation Workbench'}
      </h2>
      <div class="flex items-center gap-2.5">
        <label class="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[var(--ink-secondary)]">
          <input type="checkbox" bind:checked={autoProbe} class="accent-[var(--accent)]" />
          {isZh ? '自动探测' : 'Auto-probe'}
        </label>
        <button
          type="button"
          disabled={matrixProbing}
          onclick={() => void probeAllNodes()}
          class="cursor-pointer rounded-sm bg-[var(--accent)] px-3 py-1.5 font-mono text-xs font-medium text-white disabled:opacity-50"
        >
          {matrixProbing ? '...' : isZh ? '探测全部 11 个节点' : 'Probe All 11 Nodes'}
        </button>
        <button
          type="button"
          onclick={() => window.location.reload()}
          class="cursor-pointer rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--ink)]"
        >
          {isZh ? '刷新页面' : 'Reload'}
        </button>
      </div>
    </div>

    <div class="border-b border-[var(--border)] px-5 py-4 overflow-x-auto">
      <table class="w-full border-collapse text-left font-mono text-[11px]">
        <thead>
          <tr class="border-b border-[var(--border)] text-[var(--ink-muted)]">
            <th class="py-1.5 pr-3">Node</th>
            <th class="py-1.5 pr-3">URL</th>
            <th class="py-1.5 pr-3">Tags</th>
            <th class="py-1.5 pr-3">Snapshot ID</th>
            <th class="py-1.5 pr-3">Cache / Age</th>
            <th class="py-1.5 text-right">Delta</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[var(--border)] text-[var(--ink-secondary)]">
          {#each MATRIX_NODES as node (node.id)}
            {@const snap = matrix[node.id]}
            <tr>
              <td class="whitespace-nowrap py-1.5 pr-3 font-semibold text-[var(--ink)]">{node.label}</td>
              <td class="whitespace-nowrap py-1.5 pr-3">{node.url}</td>
              <td class="py-1.5 pr-3 text-[10px] text-[var(--ink-muted)]">{node.tags}</td>
              <td class="whitespace-nowrap py-1.5 pr-3 font-semibold text-[var(--accent)]">{snap?.generationId ?? '--'}</td>
              <td class="whitespace-nowrap py-1.5 pr-3">{snap ? `${snap.cacheStatus ?? '--'} / ${snap.age ?? '--'}s` : '--'}</td>
              <td class="whitespace-nowrap py-1.5 text-right">
                {#if snap?.changed === true}
                  <span class="rounded-xs bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">REFRESHED</span>
                {:else if snap?.changed === false}
                  <span class="text-[var(--ink-muted)]">UNCHANGED</span>
                {:else}
                  --
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <div class="grid gap-4 p-5 md:grid-cols-2">
      <div class="flex flex-col justify-between rounded-sm border border-[var(--border)] bg-[var(--bg)] p-4">
        <span class="w-fit rounded-xs border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-800">
          1 · @alicloud-esa/functions
        </span>
        <div class="mt-3 flex flex-col gap-2">
          <button type="button" disabled={busyKey !== null} onclick={() => void triggerRevalidate('fn-group-a', 'revalidateByTag(rev-group-a)', '/api/revalidate/functions', { mode: 'tag', tag: 'rev-group-a' })} class="w-full cursor-pointer rounded-sm bg-emerald-700 px-3 py-1.5 text-left font-mono text-xs font-medium text-white disabled:opacity-50">
            revalidateByTag('rev-group-a') [Group A]
          </button>
          <button type="button" disabled={busyKey !== null} onclick={() => void triggerRevalidate('fn-shared', 'revalidateByTag(rev-shared)', '/api/revalidate/functions', { mode: 'tag', tag: 'rev-shared' })} class="w-full cursor-pointer rounded-sm bg-[var(--ink)] px-3 py-1.5 text-left font-mono text-xs font-medium text-white disabled:opacity-50">
            revalidateByTag('rev-shared') [Fan-Out All]
          </button>
          <button type="button" disabled={busyKey !== null} onclick={() => void triggerRevalidate('fn-batch-tags', 'Batch Tags [rev-group-a, rev-group-b]', '/api/revalidate/functions', { mode: 'tag', tags: ['rev-group-a', 'rev-group-b'] })} class="w-full cursor-pointer rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-left font-mono text-xs font-medium text-emerald-900 disabled:opacity-50">
            Batch Tags: ['rev-group-a', 'rev-group-b']
          </button>
          <button type="button" disabled={busyKey !== null} onclick={() => void triggerRevalidate('fn-batch-paths', 'Batch Paths [alpha, beta, catalog]', '/api/revalidate/functions', { mode: 'path', paths: ['/revalidate/alpha', '/revalidate/beta', '/api/revalidate-feed/catalog'] })} class="w-full cursor-pointer rounded-sm border border-emerald-200 bg-white px-3 py-1.5 text-left font-mono text-xs font-medium text-emerald-900 disabled:opacity-50">
            Batch Paths: [alpha, beta, catalog]
          </button>
          <button type="button" disabled={busyKey !== null} onclick={() => void triggerRevalidate('fn-qs', 'Query URL ?region=cn&v=1', '/api/revalidate/functions', { mode: 'path', path: '/api/revalidate-feed/query?region=cn&v=1' })} class="w-full cursor-pointer rounded-sm border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-left font-mono text-xs font-medium text-[var(--ink)] disabled:opacity-50">
            Query URL: /api/revalidate-feed/query?region=cn&amp;v=1
          </button>
        </div>
      </div>

      <div class="flex flex-col justify-between rounded-sm border border-[var(--border)] bg-[var(--bg)] p-4">
        <div>
          <span class="rounded-xs border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-800">
            2 · POST /__esa_revalidate
          </span>
          <label class="mt-3 block">
            <span class="font-mono text-[11px] text-[var(--ink-muted)]">x-revalidate-token</span>
            <input type="text" bind:value={token} class="mt-1 w-full rounded-sm border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--ink)]" />
          </label>
        </div>
        <div class="mt-3 flex flex-col gap-2">
          <button type="button" disabled={busyKey !== null} onclick={() => void triggerRevalidate('ep-batch-tags', '/__esa_revalidate { tags: [rev-group-a, rev-group-b] }', '/__esa_revalidate', { tags: ['rev-group-a', 'rev-group-b'] }, { 'x-revalidate-token': token })} class="w-full cursor-pointer rounded-sm bg-amber-700 px-3 py-1.5 text-left font-mono text-xs font-medium text-white disabled:opacity-50">
            &#123; tags: ['rev-group-a', 'rev-group-b'] &#125;
          </button>
          <button type="button" disabled={busyKey !== null} onclick={() => void triggerRevalidate('ep-batch-paths', '/__esa_revalidate { paths: [alpha, beta] }', '/__esa_revalidate', { paths: ['/revalidate/alpha', '/revalidate/beta'] }, { 'x-revalidate-token': token })} class="w-full cursor-pointer rounded-sm border border-amber-200 bg-amber-50 px-3 py-1.5 text-left font-mono text-xs font-medium text-amber-900 disabled:opacity-50">
            &#123; paths: ['/revalidate/alpha', '/revalidate/beta'] &#125;
          </button>
        </div>
      </div>
    </div>

    {#if latest}
      <div class="border-t border-[var(--border)] px-5 py-4">
        <div class="font-mono text-xs font-semibold text-[var(--ink)]">
          HTTP {latest.status} · {latest.label} ({latest.latencyMs} ms)
        </div>
        <pre class="mt-2 overflow-x-auto rounded-sm border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-[11px]">{JSON.stringify(latest.payload, null, 2)}</pre>
      </div>
    {/if}
  </section>

  <IsrHeadersInspector />
</div>
