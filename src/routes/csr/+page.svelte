<script lang="ts">
  import { i18n } from '$lib/i18n/locale.svelte';
  let count = $state(0);
</script>

<svelte:head><title>{i18n.t('csr.title')}</title></svelte:head>
<section class="space-y-5 border-t-2 border-[var(--ink)] pt-5">
  <h1 class="text-2xl font-semibold">{i18n.t('csr.title')}</h1>
  <p class="max-w-2xl text-sm text-[var(--ink-secondary)]">{i18n.t('csr.intro')}</p>
  <button class="rounded-sm border px-3 py-2" onclick={() => count++}>{i18n.t('csr.increment')}</button>
  <output class="block font-mono" aria-live="polite">{i18n.t('csr.count', { count })}</output>
</section>
