<script lang="ts">
  import { CalendarDays, Trash, Send } from '@lucide/svelte';
  import { api } from '../lib/api';
  import { fmtDate } from '../lib/format';
  import type { ScheduledPost } from '../lib/types';

  let schedule = $state<ScheduledPost[]>([]);
  let loading = $state(true);

  async function load() {
    try {
      schedule = await api.get<ScheduledPost[]>('/api/schedule');
    } finally {
      loading = false;
    }
  }

  load();

  async function cancel(id: number) {
    await api.del(`/api/schedule/${id}`);
    await load();
  }

  const grouped = $derived(
    [...schedule]
      .sort((a, b) => a.scheduledAtMs - b.scheduledAtMs)
      .reduce<Record<string, ScheduledPost[]>>((acc, s) => {
        const day = new Date(s.scheduledAtMs).toDateString();
        (acc[day] ??= []).push(s);
        return acc;
      }, {}),
  );

  const chip = (status: string) =>
    status === 'pending'
      ? 'text-violet-300 bg-violet-500/10 border-violet-500/20'
      : status === 'missed'
        ? 'text-amber-300 bg-amber-500/10 border-amber-500/20'
        : 'text-ink-faint bg-raised border-line';
</script>

<div>
  <header class="mb-8">
    <h1 class="text-2xl font-semibold tracking-tight">Calendar</h1>
    <p class="text-sm text-ink-soft mt-1">
      Scheduled posts become due reminders — open one to publish it manually.
    </p>
  </header>

  {#if loading}
    <p class="text-ink-soft text-sm">Loading…</p>
  {:else if schedule.length === 0}
    <div class="card p-14 text-center">
      <CalendarDays class="h-8 w-8 text-ink-faint mx-auto mb-3" />
      <p class="text-ink-soft">Nothing scheduled.</p>
      <a href="#/composer" class="btn btn-primary mt-4">Schedule a post</a>
    </div>
  {:else}
    {#each Object.entries(grouped) as [day, items] (day)}
      <section class="mb-7">
        <h2 class="text-xs font-semibold text-ink-faint uppercase tracking-wider mb-3">{day}</h2>
        <div class="card divide-y divide-line">
          {#each items as s (s.id)}
            <div class="flex items-center justify-between px-5 py-4">
              <div>
                <div class="font-medium text-sm">Post #{s.postId}</div>
                <div class="text-xs text-ink-soft mt-0.5">{fmtDate(s.scheduledAtMs)}</div>
              </div>
              <div class="flex items-center gap-3">
                <span class="inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize {chip(s.status)}">
                  {s.status}
                </span>
                <a href={`#/publish/${s.postId}`} class="btn btn-ghost text-xs py-1 px-2">
                  <Send class="h-3.5 w-3.5" /> Publish
                </a>
                {#if s.status === 'pending'}
                  <button
                    onclick={() => cancel(s.id)}
                    class="text-ink-faint hover:text-danger transition-colors p-1"
                    title="Cancel"
                  >
                    <Trash class="h-4 w-4" />
                  </button>
                {/if}
              </div>
            </div>
          {/each}
        </div>
      </section>
    {/each}
  {/if}
</div>
