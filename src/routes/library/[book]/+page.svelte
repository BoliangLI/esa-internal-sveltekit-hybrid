<script lang="ts">
  import { i18n } from '$lib/i18n/locale.svelte';
  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
</script>

<svelte:head><title>{i18n.t('library.title')} · {data.book}</title></svelte:head>
<article class="space-y-3 rounded-sm border border-[var(--border)] p-5">
  <h2 class="font-semibold">{i18n.t('library.book', { book: data.book })}</h2>
  <p class="text-sm">{i18n.t('library.visit')}</p>
  <output class="break-all font-mono">{data.visit}</output>
</article>
