<script lang="ts">
  import { ArrowLeft, Check, Copy, Download, ExternalLink, Send } from '@lucide/svelte';
  import { api } from '../lib/api';
  import { PLATFORM_META, PLATFORM_URL, platformName } from '../lib/platforms';
  import type { PostDetail } from '../lib/types';

  const id = Number(location.hash.split('/').pop() || 0);

  let post = $state<PostDetail | null>(null);
  let loading = $state(true);
  let error = $state('');
  let copied = $state('');
  let working = $state('');

  async function load() {
    loading = true;
    error = '';
    try {
      post = await api.get<PostDetail>(`/api/posts/${id}`);
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      loading = false;
    }
  }

  load();

  function captionFor(platformId: string): string {
    return post?.captions.find((c) => c.platformId === platformId)?.text ?? post?.originalCaption ?? '';
  }

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      copied = key;
      setTimeout(() => {
        copied = '';
      }, 1500);
    } catch {
      /* clipboard unavailable */
    }
  }

  async function record(platformId: string, result: 'success' | 'failure', message?: string) {
    working = platformId;
    try {
      await api.post(`/api/history/posts/${id}/publish`, { platformId, result, message });
      await load();
      const platforms = post?.platforms ?? [];
      if (platforms.length > 0 && platforms.every((x) => x.status === 'published' || x.status === 'failed')) {
        await api.patch(`/api/posts/${id}`, { status: 'published' });
      }
    } finally {
      working = '';
    }
  }
</script>

<div class="max-w-3xl">
  <header class="flex items-center gap-3 mb-8">
    <a href="#/library" class="btn btn-ghost px-2" title="Back">
      <ArrowLeft class="h-4 w-4" />
    </a>
    <div>
      <h1 class="text-2xl font-semibold tracking-tight">Publish</h1>
      <p class="text-sm text-ink-soft mt-1">{post?.title || `Post #${id}`}</p>
    </div>
  </header>

  {#if loading}
    <p class="text-ink-soft text-sm">Loading…</p>
  {:else if error}
    <p class="text-danger text-sm">{error}</p>
  {:else if !post}
    <p class="text-ink-soft text-sm">Post not found.</p>
  {:else if post.platforms.length === 0}
    <div class="card p-14 text-center">
      <Send class="h-8 w-8 text-ink-faint mx-auto mb-3" />
      <p class="text-ink-soft">This post has no platforms selected.</p>
      <a href="#/library" class="btn btn-secondary mt-4">Back to library</a>
    </div>
  {:else}
    <p class="text-sm text-ink-soft mb-5">
      Publish each platform manually: copy the caption, download the media, open the platform, then mark it done.
    </p>

    <div class="space-y-4">
      {#each post.platforms as pp (pp.id)}
        {@const meta = PLATFORM_META[pp.platformId]}
        {@const caption = captionFor(pp.platformId)}
        <div class="card p-6">
          <div class="flex items-center justify-between mb-5">
            <div class="flex items-center gap-2.5">
              <span class="h-2.5 w-2.5 rounded-full" style="background-color: {meta?.color ?? '#8a8f98'}"></span>
              <span class="font-semibold">{platformName(pp.platformId)}</span>
              <span class="text-xs text-ink-faint capitalize">· {pp.status}</span>
            </div>
            <a
              href={PLATFORM_URL[pp.platformId] ?? '#'}
              target="_blank"
              class="btn btn-secondary text-xs py-1.5 px-2.5"
            >
              <ExternalLink class="h-3.5 w-3.5" /> Open
            </a>
          </div>

          <div class="mb-5">
            <div class="flex items-center justify-between mb-2">
              <span class="text-[11px] font-semibold text-ink-faint uppercase tracking-wider">Caption</span>
              <button
                onclick={() => copy(caption, `${pp.platformId}-caption`)}
                class="btn btn-ghost text-xs py-1 px-2"
              >
                {#if copied === `${pp.platformId}-caption`}
                  <Check class="h-3.5 w-3.5 text-ok" /> Copied
                {:else}
                  <Copy class="h-3.5 w-3.5" /> Copy
                {/if}
              </button>
            </div>
            <p class="text-sm text-ink-soft whitespace-pre-wrap rounded-lg border border-line bg-raised p-3">
              {caption}
            </p>
          </div>

          {#if post.media.length}
            <div class="mb-5">
              <span class="text-[11px] font-semibold text-ink-faint uppercase tracking-wider">Media</span>
              <div class="flex flex-wrap gap-2 mt-2">
                {#each post.media as m (m.id)}
                  <div class="relative group">
                    {#if m.kind === 'image'}
                      <img
                        src={`/api/media/${m.id}/file`}
                        alt={m.originalName}
                        class="h-20 w-20 object-cover rounded-lg border border-line"
                      />
                    {:else}
                      <video
                        src={`/api/media/${m.id}/file`}
                        class="h-20 w-20 object-cover rounded-lg border border-line"
                      ></video>
                    {/if}
                    <a
                      href={`/api/media/${m.id}/file`}
                      download={m.originalName}
                      title="Download"
                      class="absolute inset-0 grid place-items-center rounded-lg bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Download class="h-5 w-5 text-white" />
                    </a>
                  </div>
                {/each}
              </div>
            </div>
          {/if}

          <div class="flex items-center gap-2 flex-wrap">
            {#if pp.status === 'published'}
              <span class="inline-flex items-center gap-1.5 text-sm font-medium text-ok">
                <Check class="h-4 w-4" /> Published
              </span>
            {:else}
              <button
                onclick={() => record(pp.platformId, 'success')}
                disabled={working === pp.platformId}
                class="btn btn-primary"
              >
                {working === pp.platformId ? 'Saving…' : 'Mark published'}
              </button>
              <button
                onclick={() => record(pp.platformId, 'failure', 'Manual publish failed')}
                disabled={working === pp.platformId}
                class="btn btn-secondary"
              >
                Mark failed
              </button>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>
