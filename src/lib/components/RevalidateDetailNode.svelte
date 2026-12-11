<script lang="ts">
  import ElapsedClock from '$lib/components/ElapsedClock.svelte';
  import IsrHeadersInspector from '$lib/components/IsrHeadersInspector.svelte';

  interface Props {
    slug: string;
    declarationMode: string;
    generatedAt: string;
    generationId: string;
    queryString: string;
    tags: string[];
  }

  let { slug, declarationMode, generatedAt, generationId, queryString, tags }: Props = $props();
</script>

<div class="space-y-6">
  <nav class="flex flex-wrap items-center gap-2 rounded-sm border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-mono text-xs">
    <a href="/revalidate" class="rounded-xs border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--ink)] no-underline hover:border-[var(--accent)]">/revalidate (Hub)</a>
    <a href="/revalidate/alpha" class="rounded-xs border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--ink)] no-underline hover:border-[var(--accent)]">/revalidate/alpha (config.isr)</a>
    <a href="/revalidate/beta" class="rounded-xs border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--ink)] no-underline hover:border-[var(--accent)]">/revalidate/beta (Adapter Route)</a>
    <a href="/revalidate/control" class="rounded-xs border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--ink)] no-underline hover:border-[var(--accent)]">/revalidate/control (Control)</a>
  </nav>

  <header class="border-t-2 border-[var(--ink)] pt-5">
    <div class="flex flex-wrap items-center gap-2">
      <span class="rounded-xs border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-[11px] font-medium text-orange-800">
        ISR · 60s TTL · {declarationMode}
      </span>
      <span class="font-mono text-xs text-[var(--ink-muted)]">
        tags: {tags.join(', ')}
      </span>
    </div>
    <h1 class="mt-3 text-2xl font-semibold tracking-tight text-[var(--ink)]">
      Revalidate Topology Node: /revalidate/{slug}
    </h1>
  </header>

  <section
    class="grid gap-4 sm:grid-cols-3"
    data-isr-generated-at={generatedAt}
    data-isr-generation-id={generationId}
    data-isr-query={queryString}
  >
    <div class="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
      <div class="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">Generation ID</div>
      <div class="mt-1.5 font-mono text-sm font-semibold text-[var(--accent)]">{generationId}</div>
      <div class="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">{generatedAt}</div>
    </div>
    <div class="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
      <div class="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">QueryString</div>
      <div class="mt-1.5 font-mono text-xs font-semibold text-[var(--ink)]">{queryString || '(none)'}</div>
    </div>
    <div class="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
      <div class="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">Cache-Tag</div>
      <div class="mt-1.5 font-mono text-xs font-semibold text-[var(--ink)]">{tags.join(', ')}</div>
    </div>
  </section>

  <ElapsedClock
    {generatedAt}
    {generationId}
    headingKey="isr.windowTitle"
    elapsedLabelKey="isr.elapsedAge"
    stateLabelKey="isr.cacheState"
    ttlSeconds={60}
  />

  <IsrHeadersInspector />
</div>
