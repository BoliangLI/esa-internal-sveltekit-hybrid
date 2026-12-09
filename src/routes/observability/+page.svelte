<script lang="ts">
  import { i18n } from '$lib/i18n/locale.svelte';
  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
  const spans = ['root', 'current'] as const;
</script>

<svelte:head><title>{i18n.t('trace.title')}</title></svelte:head>
<article class="space-y-5">
  <h1 class="text-2xl font-semibold">{i18n.t('trace.title')}</h1>
  <p>{i18n.t('trace.intro')}</p>
  <p data-tracing-enabled={String(data.enabled)}>
    {i18n.t('trace.enabled')} · <strong>{i18n.t(data.enabled ? 'trace.yes' : 'trace.no')}</strong>
  </p>
  <div class="grid gap-4 sm:grid-cols-2">
    {#each spans as name (name)}
      {@const span = data[name]}
      <section class="space-y-2 rounded-sm border border-[var(--border)] p-4" data-span={name} data-recording={String(span.recording)}>
        <h2 class="font-semibold">{i18n.t(name === 'root' ? 'trace.root' : 'trace.current')}</h2>
        <p>{i18n.t('trace.recording')} · {i18n.t(span.recording ? 'trace.yes' : 'trace.no')}</p>
        {#if span.context}
          <dl class="break-all font-mono text-sm">
            <dt>traceId</dt><dd>{span.context.traceId}</dd>
            <dt>spanId</dt><dd>{span.context.spanId}</dd>
          </dl>
        {:else}
          <p>{i18n.t('trace.missing')}</p>
        {/if}
      </section>
    {/each}
  </div>
  <p>{i18n.t('trace.help')}</p>
  <a href="/observability" data-sveltekit-reload class="text-[var(--accent)] underline">{i18n.t('trace.reload')}</a>
</article>
