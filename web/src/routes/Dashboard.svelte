<script lang="ts">
  import { FileText, CalendarClock, CircleCheck, Plus, ArrowUpRight, Smartphone, WifiOff } from '@lucide/svelte';
  import { api } from '../lib/api';
  import { fmtDate } from '../lib/format';
  import StatusBadge from '../components/StatusBadge.svelte';
  import type { Post, ScheduledPost, NetworkInfo } from '../lib/types';

  let posts = $state<Post[]>([]);
  let schedule = $state<ScheduledPost[]>([]);
  let network = $state<NetworkInfo | null>(null);
  let loading = $state(true);

  async function load() {
    try {
      [posts, schedule, network] = await Promise.all([
        api.get<Post[]>('/api/posts'),
        api.get<ScheduledPost[]>('/api/schedule'),
        api.get<NetworkInfo>('/api/network'),
      ]);
    } finally {
      loading = false;
    }
  }

  load();

  const counts = $derived({
    drafts: posts.filter((p) => p.status === 'draft' || p.status === 'ready').length,
    scheduled: posts.filter((p) => p.status === 'scheduled').length,
    published: posts.filter((p) => p.status === 'published').length,
  });

  const stat = $derived([
    { label: 'Drafts', value: counts.drafts, to: '#/library', icon: FileText },
    { label: 'Scheduled', value: counts.scheduled, to: '#/calendar', icon: CalendarClock },
    { label: 'Published', value: counts.published, to: '#/history', icon: CircleCheck },
  ]);

  const upcoming = $derived(
    schedule
      .filter((s) => s.status === 'pending')
      .sort((a, b) => a.scheduledAtMs - b.scheduledAtMs)
      .slice(0, 5),
  );

  const recent = $derived(
    [...posts].sort((a, b) => b.updatedAtMs - a.updatedAtMs).slice(0, 5),
  );
</script>

<div>
  <header class="flex items-end justify-between mb-8">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p class="text-sm text-ink-soft mt-1">Your content at a glance.</p>
    </div>
    <a href="#/composer" class="btn btn-primary"><Plus class="h-4 w-4" /> New post</a>
  </header>

  {#if network}
    {#if network.lan && network.urls.length}
      <div class="mb-8 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex items-start gap-3">
        <Smartphone class="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
        <div class="text-sm leading-relaxed">
          <span class="font-medium text-emerald-200">Phone access is on.</span>
          <span class="text-ink-soft"> On your phone (same Wi-Fi), open </span>
          <span class="font-mono text-emerald-200">{network.urls[0]}</span>
        </div>
      </div>
    {:else}
      <div class="mb-8 rounded-xl border border-line bg-raised p-4 flex items-start gap-3">
        <WifiOff class="h-5 w-5 text-ink-faint shrink-0 mt-0.5" />
        <div class="text-sm leading-relaxed text-ink-soft">
          Phone access is off. Restart with <code class="font-mono text-ink">bun run start:lan</code> to use LazyCreator on your phone.
        </div>
      </div>
    {/if}
  {/if}

  {#if loading}
    <p class="text-ink-soft text-sm">Loading…</p>
  {:else}
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      {#each stat as s (s.label)}
        {@const Icon = s.icon}
        <a href={s.to} class="card p-5 group hover:border-line-strong transition-colors">
          <div class="flex items-center justify-between mb-5">
            <div class="h-9 w-9 rounded-lg bg-accent-soft text-accent grid place-items-center">
              <Icon class="h-[18px] w-[18px]" />
            </div>
            <ArrowUpRight
              class="h-4 w-4 text-ink-faint opacity-0 group-hover:opacity-100 transition-opacity"
            />
          </div>
          <div class="text-3xl font-semibold tabular-nums tracking-tight">{s.value}</div>
          <div class="text-sm text-ink-soft mt-0.5">{s.label}</div>
        </a>
      {/each}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section>
        <h2 class="text-xs font-semibold text-ink-faint uppercase tracking-wider mb-3">Upcoming</h2>
        <div class="card divide-y divide-line">
          {#if upcoming.length === 0}
            <p class="p-5 text-sm text-ink-faint">Nothing scheduled yet.</p>
          {:else}
            {#each upcoming as s (s.id)}
              <div class="flex items-center justify-between px-5 py-3.5 text-sm">
                <span class="font-medium">Post #{s.postId}</span>
                <span class="text-ink-soft">{fmtDate(s.scheduledAtMs)}</span>
              </div>
            {/each}
          {/if}
        </div>
      </section>

      <section>
        <h2 class="text-xs font-semibold text-ink-faint uppercase tracking-wider mb-3">Recent posts</h2>
        <div class="card divide-y divide-line">
          {#if recent.length === 0}
            <p class="p-5 text-sm text-ink-faint">No posts yet.</p>
          {:else}
            {#each recent as p (p.id)}
              <div class="flex items-center justify-between px-5 py-3.5 text-sm">
                <span class="truncate pr-3">{p.title || p.originalCaption || `Post #${p.id}`}</span>
                <StatusBadge status={p.status} />
              </div>
            {/each}
          {/if}
        </div>
      </section>
    </div>
  {/if}
</div>
