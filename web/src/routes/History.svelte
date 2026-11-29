<script lang="ts">
  import { ExternalLink } from '@lucide/svelte';
  import { api } from '../lib/api';
  import { fmtDate } from '../lib/format';
  import { platformName } from '../lib/platforms';
  import type { HistoryEntry } from '../lib/types';

  let entries = $state<HistoryEntry[]>([]);
  let loading = $state(true);

  async function load() {
    try {
      entries = await api.get<HistoryEntry[]>('/api/history');
    } finally {
      loading = false;
    }
  }

  load();

  const resultStyle: Record<string, string> = {
    success: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
    recorded: 'text-sky-300 bg-sky-500/10 border-sky-500/20',
    failure: 'text-red-300 bg-red-500/10 border-red-500/20',
    skipped: 'text-ink-faint bg-raised border-line',
  };
</script>

<div>
  <header class="mb-8">
    <h1 class="text-2xl font-semibold tracking-tight">History</h1>
    <p class="text-sm text-ink-soft mt-1">Publishing attempts and results.</p>
  </header>

  {#if loading}
    <p class="text-ink-soft text-sm">Loading…</p>
  {:else if entries.length === 0}
    <div class="card p-14 text-center">
      <p class="text-ink-soft">No publishing history yet.</p>
    </div>
  {:else}
    <div class="card divide-y divide-line">
      {#each entries as e (e.id)}
        <div class="flex items-center justify-between px-5 py-4">
          <div class="min-w-0">
            <div class="text-sm font-medium">
              Post #{e.postId} <span class="text-ink-faint mx-1">→</span> {platformName(e.platformId)}
              <span class="text-ink-faint ml-1">· {e.attempt}</span>
            </div>
            {#if e.externalId}
              <a
                href={e.externalId}
                target="_blank"
                class="inline-flex items-center gap-1 text-xs text-ink-soft hover:text-ink transition-colors truncate"
              >
                <ExternalLink class="h-3 w-3" /> {e.externalId}
              </a>
            {/if}
          </div>
          <div class="flex items-center gap-4 shrink-0">
            <span class="inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize {resultStyle[e.result] ?? 'text-ink-faint bg-raised border-line'}">
              {e.result}
            </span>
            <span class="text-xs text-ink-faint">{fmtDate(e.createdAtMs)}</span>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>
