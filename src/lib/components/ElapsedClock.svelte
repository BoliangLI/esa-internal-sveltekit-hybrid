<script lang="ts">
  import { i18n } from '$lib/i18n/locale.svelte';
  import type { MessageKey } from '$lib/i18n/messages';

  interface Props {
    generatedAt: string;
    headingKey: MessageKey;
    elapsedLabelKey: MessageKey;
    stateLabelKey: MessageKey;
    ttlSeconds?: number;
    staticStateKey?: MessageKey;
  }

  let {
    generatedAt,
    headingKey,
    elapsedLabelKey,
    stateLabelKey,
    ttlSeconds,
    staticStateKey,
  }: Props = $props();

  let nowMs = $state<number | null>(null);

  $effect(() => {
    nowMs = Date.now();
    const id = window.setInterval(() => {
      nowMs = Date.now();
    }, 1000);
    return () => window.clearInterval(id);
  });

  const generatedMs = $derived(Date.parse(generatedAt));
  const elapsed = $derived(
    nowMs !== null && !Number.isNaN(generatedMs)
      ? Math.max(0, Math.floor((nowMs - generatedMs) / 1000))
      : null
  );
  const progressPct = $derived(
    ttlSeconds && elapsed !== null ? Math.min(100, Math.round((elapsed / ttlSeconds) * 100)) : 0
  );
  const isExpired = $derived(Boolean(ttlSeconds && elapsed !== null && elapsed >= ttlSeconds));
</script>

<section class="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-5">
  <div class="flex flex-wrap items-baseline justify-between gap-2">
    <span class="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
      {i18n.t(headingKey)}
    </span>
    <span class="font-mono text-xs text-[var(--ink-secondary)]">
      {nowMs !== null ? new Date(nowMs).toISOString() : i18n.t('common.synchronizing')}
    </span>
  </div>

  <div class="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2">
    <div>
      <div class="text-xs text-[var(--ink-muted)]">{i18n.t(elapsedLabelKey)}</div>
      <div class="mt-0.5 font-mono text-xl font-semibold text-[var(--ink)]">
        {elapsed !== null ? i18n.t('common.secondsShort', { seconds: elapsed }) : '--'}
      </div>
    </div>
    <div>
      <div class="text-xs text-[var(--ink-muted)]">{i18n.t(stateLabelKey)}</div>
      <div class="mt-0.5 font-mono text-sm font-medium text-[var(--ink)]">
        {#if ttlSeconds}
          {#if elapsed === null}
            {i18n.t('isr.initialWindow')}
          {:else if isExpired}
            {i18n.t('isr.statusExpired', { elapsed, ttl: ttlSeconds })}
          {:else}
            {i18n.t('isr.statusFresh', { elapsed, ttl: ttlSeconds })}
          {/if}
        {:else if staticStateKey}
          {i18n.t(staticStateKey)}
        {/if}
      </div>
    </div>
  </div>

  {#if ttlSeconds}
    <div class="mt-4 h-1.5 w-full overflow-hidden rounded-xs bg-[var(--surface-subtle)]">
      <div
        class={`h-full transition-all duration-500 ${isExpired ? 'bg-amber-600' : 'bg-[var(--accent)]'}`}
        style={`width: ${progressPct}%`}
      ></div>
    </div>
  {/if}
</section>
