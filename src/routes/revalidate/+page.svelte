<script lang="ts">
  import { onMount } from 'svelte';
  import { i18n } from '$lib/i18n/locale.svelte';
  import { mountRefresh, SDK, HOOK } from '$lib/refreshDemo';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  const isZh = $derived(i18n.current === 'zh');
  let panel: HTMLElement;
  onMount(() => mountRefresh(panel));
</script>

<svelte:head><title>Revalidate</title></svelte:head>

<section bind:this={panel} class="mx-auto max-w-2xl space-y-6" data-isr-generation-id={data.generationId} data-isr-generated-at={data.generatedAt}>
  <header class="space-y-2">
    <div class="font-mono text-xs text-[var(--ink-muted)]">ISR · 60s</div>
    <h1 class="text-2xl font-semibold">{isZh ? '按需刷新当前页' : 'Refresh this page'}</h1>
    <p class="text-sm">{isZh ? '任选一个按钮。页面重新生成后，下方的生成 ID 会自动更新。' : 'Choose either button. Watch the generation ID change when the page is rebuilt.'}</p>
  </header>
  <div class="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
    <div class="text-sm text-[var(--ink-muted)]">{isZh ? '生成 ID' : 'Generation ID'}</div>
    <div class="font-mono text-3xl font-semibold text-[var(--accent)]" data-current-id="">{data.generationId}</div>
    <time class="block font-mono text-xs">{data.generatedAt}</time>
    <div class="flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--border)] pt-4 text-sm">
      <span>URL <code>/revalidate</code></span>
      <span>Tag <code>revalidate-demo</code></span>
    </div>
  </div>
  <label class="block text-sm font-medium">{isZh ? '调用方式' : 'Method'}
    <select class="mt-2 block w-full rounded-md border border-[var(--border)] bg-[var(--surface)] p-3 font-mono">
      <option value="sdk">@alicloud-esa/functions</option>
      <option value="webhook">Webhook</option>
    </select>
  </label>
  <div data-webhook="" hidden>
    <label class="block text-sm">Webhook Token
      <input type="password" autocomplete="off" placeholder="ESA_REVALIDATE_TOKEN" class="mt-2 block w-full rounded-md border border-[var(--border)] bg-[var(--surface)] p-3" />
    </label>
    <details class="mt-3 text-sm">
      <summary class="cursor-pointer">{isZh ? 'Webhook 请求示例' : 'Webhook request examples'}</summary>
      <pre class="mt-2 overflow-x-auto rounded-md bg-slate-100 p-3 text-xs text-slate-900">{HOOK}</pre>
    </details>
  </div>
  <details data-sdk="" class="text-sm">
    <summary class="cursor-pointer">{isZh ? '查看服务端代码' : 'Server code'}</summary>
    <pre class="mt-2 overflow-x-auto rounded-md bg-slate-100 p-3 text-xs text-slate-900">{SDK}</pre>
  </details>
  <div class="grid gap-3 sm:grid-cols-2">
    <button type="button" value="path" class="cursor-pointer rounded-md bg-blue-700 px-4 py-3 font-medium text-white hover:bg-blue-800 disabled:opacity-50">{isZh ? '按 URL 刷新' : 'Refresh by URL'}</button>
    <button type="button" value="tag" class="cursor-pointer rounded-md bg-emerald-700 px-4 py-3 font-medium text-white hover:bg-emerald-800 disabled:opacity-50">{isZh ? '按 Tag 刷新' : 'Refresh by Tag'}</button>
  </div>
  <p class="min-h-6 text-sm font-medium" role="status" aria-live="polite"></p>
</section>
