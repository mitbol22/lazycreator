<script lang="ts">
  import { Upload, X, Check, Clock, Eye } from '@lucide/svelte';
  import { api } from '../lib/api';
  import { PLATFORM_META } from '../lib/platforms';
  import PlatformPreview from '../components/PlatformPreview.svelte';
  import type { Platform, Post, PostDetail, MediaItem } from '../lib/types';

  const hash = location.hash.replace(/^#/, '');
  const id = hash.startsWith('/composer/') ? Number(hash.split('/').pop() || 0) : 0;
  const editing = id > 0;

  let platforms = $state<Platform[]>([]);
  let title = $state('');
  let originalCaption = $state('');
  let selected = $state<string[]>([]);
  let captionByPlatform = $state<Record<string, string>>({});
  let files = $state<File[]>([]);
  let existingMedia = $state<MediaItem[]>([]);
  let removedMediaIds = $state<number[]>([]);
  let scheduleAt = $state('');
  let scheduleId = $state<number | null>(null);
  let loading = $state(editing);
  let busy = $state(false);
  let message = $state('');
  let dragging = $state(false);
  let fileInput = $state<HTMLInputElement>();
  let showPreview = $state(false);
  let previewMedia = $state<Array<{ kind: 'image' | 'video'; url: string }>>([]);

  function toLocalInput(ms: number): string {
    const d = new Date(ms);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  async function init() {
    platforms = await api.get<Platform[]>('/api/platforms');
    if (editing) {
      const p = await api.get<PostDetail>(`/api/posts/${id}`);
      title = p.title ?? '';
      originalCaption = p.originalCaption;
      selected = p.platforms.map((pp) => pp.platformId);
      const caps: Record<string, string> = {};
      for (const c of p.captions) caps[c.platformId] = c.text;
      captionByPlatform = caps;
      existingMedia = p.media;
      if (p.schedule) {
        scheduleAt = toLocalInput(p.schedule.scheduledAtMs);
        scheduleId = p.schedule.id;
      }
    }
    loading = false;
  }

  init();

  function togglePlatform(platformId: string) {
    selected = selected.includes(platformId)
      ? selected.filter((p) => p !== platformId)
      : [...selected, platformId];
  }

  function addFiles(list: FileList | File[]) {
    files = [...files, ...Array.from(list)];
  }

  function onFiles(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    if (input.files) addFiles(input.files);
    input.value = '';
  }

  function onDragOver(e: DragEvent) {
    e.preventDefault();
    dragging = true;
  }

  function onDragLeave() {
    dragging = false;
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    dragging = false;
    if (e.dataTransfer?.files) addFiles(e.dataTransfer.files);
  }

  function removeFile(i: number) {
    files = files.filter((_, idx) => idx !== i);
  }

  function removeExisting(mediaId: number) {
    existingMedia = existingMedia.filter((m) => m.id !== mediaId);
    removedMediaIds = [...removedMediaIds, mediaId];
  }

  function previewUrl(file: File) {
    return URL.createObjectURL(file);
  }

  function openPreview() {
    previewMedia = [
      ...existingMedia.map((m) => ({
        kind: m.kind,
        url: `/api/media/${m.id}/file`,
      })),
      ...files.map((f) => ({
        kind: (f.type.startsWith('video') ? 'video' : 'image') as 'image' | 'video',
        url: URL.createObjectURL(f),
      })),
    ];
    showPreview = true;
  }

  function captionFor(platformId: string) {
    return captionByPlatform[platformId]?.trim() || originalCaption;
  }

  async function save(kind: 'draft' | 'schedule') {
    if (busy) return;
    if (!originalCaption.trim() && files.length === 0 && existingMedia.length === 0) {
      message = 'Add a caption or at least one media file.';
      return;
    }
    if (kind === 'schedule' && !scheduleAt) {
      message = 'Pick a schedule time first.';
      return;
    }
    busy = true;
    message = '';
    try {
      let postId = id;
      if (editing) {
        await api.patch(`/api/posts/${id}`, { title: title.trim() || null, originalCaption });
      } else {
        const post = await api.post<Post>('/api/posts', {
          title: title.trim() || null,
          originalCaption,
        });
        postId = post.id;
      }

      await api.put(`/api/posts/${postId}/platforms`, { platformIds: selected });

      const caps = selected.map((pid) => ({
        platformId: pid,
        text: (captionByPlatform[pid] ?? '').trim() || originalCaption,
      }));
      await api.put(`/api/posts/${postId}/captions`, { captions: caps });

      for (const f of files) {
        const fd = new FormData();
        fd.append('file', f);
        fd.append('kind', f.type.startsWith('video') ? 'video' : 'image');
        await fetch(`/api/posts/${postId}/media`, { method: 'POST', body: fd });
      }

      for (const mid of removedMediaIds) {
        await api.del(`/api/media/${mid}`);
      }

      if (kind === 'schedule' && scheduleAt) {
        const dt = new Date(scheduleAt).getTime();
        await api.post(`/api/schedule/posts/${postId}`, { scheduledAtMs: dt });
      } else if (editing && scheduleId) {
        await api.del(`/api/schedule/${scheduleId}`);
      }

      location.hash = '#/library';
    } catch (e) {
      message = e instanceof Error ? e.message : String(e);
    } finally {
      busy = false;
    }
  }
</script>

<div class="max-w-3xl">
  <header class="flex items-end justify-between mb-8 flex-wrap gap-3">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight">{editing ? 'Edit post' : 'Composer'}</h1>
      <p class="text-sm text-ink-soft mt-1">Create once, publish everywhere.</p>
    </div>
    <button onclick={openPreview} class="btn btn-secondary">
      <Eye class="h-4 w-4" /> Preview
    </button>
  </header>

  {#if loading}
    <p class="text-ink-soft text-sm">Loading…</p>
  {:else}
    <div class="space-y-6">
      <!-- Details -->
      <section class="card p-6">
        <div class="space-y-4">
          <div>
            <label for="composer-title" class="label">Internal title <span class="text-ink-faint">(optional)</span></label>
            <input id="composer-title" bind:value={title} placeholder="e.g. Product launch" class="input" />
          </div>
          <div>
            <label for="composer-caption" class="label">Original caption</label>
            <textarea
              id="composer-caption"
              bind:value={originalCaption}
              rows={3}
              placeholder="Write your caption…"
              class="input resize-y"
            ></textarea>
          </div>
        </div>
      </section>

      <!-- Media -->
      <section class="card p-6">
        <span class="label">Media</span>

        <input
          bind:this={fileInput}
          type="file"
          multiple
          accept="image/*,video/*"
          class="hidden"
          onchange={onFiles}
        />

        {#if existingMedia.length || files.length}
          <div class="flex flex-wrap gap-3">
            {#each existingMedia as m (m.id)}
              <div class="relative group">
                {#if m.kind === 'image'}
                  <img src={`/api/media/${m.id}/file`} alt={m.originalName} class="h-24 w-24 object-cover rounded-lg border border-line" />
                {:else}
                  <video src={`/api/media/${m.id}/file`} class="h-24 w-24 object-cover rounded-lg border border-line"></video>
                {/if}
                <button
                  onclick={() => removeExisting(m.id)}
                  class="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-danger text-white grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X class="h-3 w-3" />
                </button>
              </div>
            {/each}

            {#each files as f, i (i)}
              <div class="relative group">
                {#if f.type.startsWith('video')}
                  <video src={previewUrl(f)} class="h-24 w-24 object-cover rounded-lg border border-line"></video>
                {:else}
                  <img src={previewUrl(f)} alt={f.name} class="h-24 w-24 object-cover rounded-lg border border-line" />
                {/if}
                <button
                  onclick={() => removeFile(i)}
                  class="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-danger text-white grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X class="h-3 w-3" />
                </button>
              </div>
            {/each}

            <button
              onclick={() => fileInput?.click()}
              class="h-24 w-24 rounded-lg border border-dashed border-line hover:border-line-strong text-ink-faint grid place-items-center transition-colors"
            >
              <Upload class="h-5 w-5" />
            </button>
          </div>
        {:else}
          <button
            onclick={() => fileInput?.click()}
            ondragover={onDragOver}
            ondragleave={onDragLeave}
            ondrop={onDrop}
            class="w-full rounded-lg border border-dashed py-10 flex flex-col items-center gap-2 text-ink-soft transition-colors
              {dragging ? 'border-accent-border bg-accent-soft text-accent' : 'border-line hover:border-line-strong'}"
          >
            <Upload class="h-6 w-6" />
            <span class="text-sm">Drop images or videos here, or click to browse</span>
          </button>
        {/if}
      </section>

      <!-- Platforms -->
      <section class="card p-6">
        <span class="label">Platforms</span>
        <div class="flex flex-wrap gap-2">
          {#each platforms as p (p.id)}
            {@const active = selected.includes(p.id)}
            {@const color = PLATFORM_META[p.id]?.color ?? '#8a8f98'}
            <button
              onclick={() => togglePlatform(p.id)}
              class="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors
                {active
                  ? 'border-accent-border bg-accent-soft text-ink'
                  : 'border-line bg-raised text-ink-soft hover:border-line-strong hover:text-ink'}"
            >
              <span class="h-2 w-2 rounded-full" style="background-color: {color}"></span>
              {p.name}
              {#if active}
                <Check class="h-3.5 w-3.5 text-accent" />
              {/if}
            </button>
          {/each}
        </div>
      </section>

      <!-- Per-platform captions -->
      {#if selected.length}
        <section class="card p-6">
          <span class="label">Captions per platform</span>
          <div class="space-y-4">
            {#each selected as pid (pid)}
              {@const color = PLATFORM_META[pid]?.color ?? '#8a8f98'}
              {@const limit = PLATFORM_META[pid]?.limit ?? 0}
              {@const text = captionByPlatform[pid] ?? ''}
              <div>
                <div class="flex items-center gap-1.5 text-xs text-ink-soft mb-1.5">
                  <span class="h-1.5 w-1.5 rounded-full" style="background-color: {color}"></span>
                  {PLATFORM_META[pid]?.name ?? pid}
                </div>
                <textarea
                  rows={2}
                  value={text}
                  placeholder={originalCaption || 'Caption…'}
                  oninput={(e) => (captionByPlatform[pid] = e.currentTarget.value)}
                  class="input resize-y"
                ></textarea>
                <div class="flex justify-end mt-1 text-[11px] {text.length > limit ? 'text-danger' : 'text-ink-faint'}">
                  {text.length} / {limit}
                </div>
              </div>
            {/each}
          </div>
        </section>
      {/if}

      <!-- Schedule -->
      <section class="card p-6">
        <label for="composer-schedule" class="label">Schedule <span class="text-ink-faint">(optional — becomes a due reminder)</span></label>
        <div class="flex items-center gap-2">
          <Clock class="h-4 w-4 text-ink-faint" />
          <input
            id="composer-schedule"
            type="datetime-local"
            bind:value={scheduleAt}
            class="input max-w-xs"
          />
        </div>
      </section>

      {#if message}
        <p class="text-danger text-sm">{message}</p>
      {/if}

      <div class="flex items-center gap-3 flex-wrap">
        <button onclick={() => save('draft')} disabled={busy} class="btn btn-secondary">
          {editing ? 'Save changes' : 'Save draft'}
        </button>
        <button onclick={() => save('schedule')} disabled={busy} class="btn btn-primary">
          {busy ? 'Saving…' : 'Save & schedule'}
        </button>
      </div>
    </div>
  {/if}
</div>

{#if showPreview}
  <div
    class="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50"
    onclick={() => (showPreview = false)}
  >
    <div
      class="card max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6"
      role="dialog"
      aria-modal="true"
      onclick={(e) => e.stopPropagation()}
    >
      <div class="flex items-center justify-between mb-5">
        <h2 class="text-lg font-semibold">Preview</h2>
        <button onclick={() => (showPreview = false)} class="text-ink-soft hover:text-ink">
          <X class="h-5 w-5" />
        </button>
      </div>

      {#if selected.length === 0}
        <p class="text-ink-soft text-sm">Select at least one platform to preview.</p>
      {:else}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {#each selected as pid (pid)}
            <PlatformPreview {pid} caption={captionFor(pid)} media={previewMedia} />
          {/each}
        </div>
      {/if}
    </div>
  </div>
{/if}
