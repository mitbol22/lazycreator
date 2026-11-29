<script lang="ts">
  import { Plus, Search, Trash, X, Send, Pencil } from '@lucide/svelte';
  import { api } from '../lib/api';
  import { fmtDate } from '../lib/format';
  import StatusBadge from '../components/StatusBadge.svelte';
  import PlatformBadge from '../components/PlatformBadge.svelte';
  import type { Post, PostDetail } from '../lib/types';

  let posts = $state<Post[]>([]);
  let query = $state('');
  let loading = $state(true);
  let error = $state('');
  let preview = $state<PostDetail | null>(null);

  async function load() {
    loading = true;
    error = '';
    try {
      posts = await api.get<Post[]>('/api/posts');
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      loading = false;
    }
  }

  load();

  const filtered = $derived(
    query.trim()
      ? posts.filter(
          (p) =>
            (p.title ?? '').toLowerCase().includes(query.trim().toLowerCase()) ||
            p.originalCaption.toLowerCase().includes(query.trim().toLowerCase()),
        )
      : posts,
  );

  async function openPreview(id: number) {
    preview = await api.get<PostDetail>(`/api/posts/${id}`);
  }

  async function remove(id: number) {
    if (!confirm('Delete this post and its media?')) return;
    await api.del(`/api/posts/${id}`);
    if (preview?.id === id) preview = null;
    await load();
  }
</script>

<div>
  <header class="flex items-end justify-between mb-8">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight">Library</h1>
      <p class="text-sm text-ink-soft mt-1">All your posts and drafts.</p>
    </div>
    <a href="#/composer" class="btn btn-primary"><Plus class="h-4 w-4" /> New post</a>
  </header>

  {#if error}
    <p class="text-danger text-sm mb-4">{error}</p>
  {/if}

  {#if posts.length}
    <div class="relative mb-5 max-w-xs">
      <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-faint" />
      <input
        bind:value={query}
        placeholder="Search posts…"
        class="input pl-9"
      />
    </div>
  {/if}

  {#if loading}
    <p class="text-ink-soft text-sm">Loading…</p>
  {:else if posts.length === 0}
    <div class="card p-14 text-center">
      <p class="text-ink-soft">No posts yet.</p>
      <a href="#/composer" class="btn btn-primary mt-4"><Plus class="h-4 w-4" /> Create your first post</a>
    </div>
  {:else if filtered.length === 0}
    <p class="text-ink-faint text-sm">No posts match “{query}”.</p>
  {:else}
    <ul class="space-y-2">
      {#each filtered as p (p.id)}
        <li class="card flex items-center gap-4 px-5 py-3.5 hover:border-line-strong transition-colors">
          <button onclick={() => openPreview(p.id)} class="flex-1 text-left min-w-0">
            <div class="font-medium truncate">{p.title || `Post #${p.id}`}</div>
            <div class="text-sm text-ink-soft truncate">{p.originalCaption || 'No caption'}</div>
          </button>
          <StatusBadge status={p.status} />
          <span class="hidden sm:inline text-xs text-ink-faint w-32 text-right">
            {fmtDate(p.updatedAtMs)}
          </span>
          <button
            onclick={() => remove(p.id)}
            class="text-ink-faint hover:text-danger transition-colors p-1"
            title="Delete"
          >
            <Trash class="h-4 w-4" />
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>

{#if preview}
  <div
    class="fixed inset-0 bg-black/70 flex items-center justify-center p-6 z-50"
    onclick={() => (preview = null)}
  >
    <div
      class="card max-w-lg w-full max-h-[90vh] overflow-y-auto p-6"
      role="dialog"
      aria-modal="true"
      onclick={(e) => e.stopPropagation()}
    >
      <div class="flex items-start justify-between mb-5">
        <div class="flex items-center gap-3">
          <h2 class="text-lg font-semibold">{preview.title || `Post #${preview.id}`}</h2>
          <StatusBadge status={preview.status} />
        </div>
        <button onclick={() => (preview = null)} class="text-ink-soft hover:text-ink">
          <X class="h-5 w-5" />
        </button>
      </div>

      <p class="text-ink-soft whitespace-pre-wrap mb-5">{preview.originalCaption}</p>

      {#if preview.media.length}
        <div class="flex flex-wrap gap-2 mb-5">
          {#each preview.media as m (m.id)}
            {#if m.kind === 'image'}
              <img
                src={`/api/media/${m.id}/file`}
                alt={m.originalName}
                class="h-24 w-24 object-cover rounded-lg border border-line"
              />
            {:else}
              <video
                src={`/api/media/${m.id}/file`}
                class="h-24 w-24 object-cover rounded-lg border border-line"
              ></video>
            {/if}
          {/each}
        </div>
      {/if}

      <dl class="space-y-2 text-sm mb-6">
        <div class="flex items-center gap-3">
          <dt class="text-ink-faint w-24 shrink-0">Platforms</dt>
          <dd class="flex flex-wrap gap-1.5">
            {#each preview.platforms as pp (pp.id)}
              <PlatformBadge id={pp.platformId} />
            {/each}
            {#if preview.platforms.length === 0}
              <span class="text-ink-faint">None selected</span>
            {/if}
          </dd>
        </div>
        {#each preview.captions as c (c.id)}
          <div class="flex gap-3">
            <dt class="text-ink-faint w-24 shrink-0 capitalize">{c.platformId}</dt>
            <dd class="text-ink-soft">{c.text}</dd>
          </div>
        {/each}
        {#if preview.schedule}
          <div class="flex gap-3">
            <dt class="text-ink-faint w-24 shrink-0">Scheduled</dt>
            <dd class="text-ink-soft">{fmtDate(preview.schedule.scheduledAtMs)}</dd>
          </div>
        {/if}
      </dl>

      <div class="flex justify-end gap-2 flex-wrap">
        <button onclick={() => remove(preview!.id)} class="btn btn-secondary">
          <Trash class="h-4 w-4" /> Delete
        </button>
        <a href={`#/composer/${preview.id}`} class="btn btn-secondary">
          <Pencil class="h-4 w-4" /> Edit
        </a>
        <a href={`#/publish/${preview.id}`} class="btn btn-primary">
          <Send class="h-4 w-4" /> Publish
        </a>
      </div>
    </div>
  </div>
{/if}
