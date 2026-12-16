<script lang="ts">
  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
</script>

<section class="space-y-4 border-t-2 pt-5" data-isr-generation-id={data.generationId}>
  <a class="underline" href="/revalidate">← Revalidate</a>
  <h1 class="text-xl font-semibold">Cache-Tag · revalidate-control</h1>
  <p>Generation ID · <code>{data.generationId}</code></p>
</section>
