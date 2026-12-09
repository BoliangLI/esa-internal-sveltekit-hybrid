<script lang="ts">
  import type { Snippet } from 'svelte';
  import { i18n } from '$lib/i18n/locale.svelte';
  let { children }: { children: Snippet } = $props();
</script>

<section class="space-y-6 border-t-2 border-[var(--ink)] pt-5">
  <h1 class="text-2xl font-semibold">{i18n.t('library.title')}</h1>
  <p class="max-w-2xl text-sm text-[var(--ink-secondary)]">{i18n.t('library.intro')}</p>
  <nav aria-label={i18n.t('library.entries')} class="flex gap-4 underline">
    <a href="/library/atlas">Atlas</a><a href="/library/luna">Luna</a>
  </nav>
  {@render children()}
</section>
