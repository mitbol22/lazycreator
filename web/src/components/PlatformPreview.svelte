<script lang="ts">
  import { Heart, MessageCircle, Send, Ellipsis, Repeat2, Bookmark } from '@lucide/svelte';

  interface PreviewMedia {
    kind: 'image' | 'video';
    url: string;
  }

  let { pid, caption, media }: { pid: string; caption: string; media: PreviewMedia[] } = $props();

  const first = $derived(media[0] ?? null);
</script>

{#if pid === 'x'}
  <div class="rounded-xl border border-line bg-canvas p-4">
    <div class="flex items-start gap-3">
      <div class="h-9 w-9 rounded-full bg-raised border border-line shrink-0"></div>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1 text-sm">
          <span class="font-semibold">You</span>
          <span class="text-ink-faint">@yourhandle · now</span>
        </div>
        <p class="text-[15px] mt-1 whitespace-pre-wrap break-words">{caption}</p>
        {#each media as m (m.url)}
          {#if m.kind === 'image'}
            <img src={m.url} alt="" class="mt-3 rounded-xl border border-line max-h-56 object-cover" />
          {:else}
            <video src={m.url} class="mt-3 rounded-xl border border-line max-h-56"></video>
          {/if}
        {/each}
        <div class="flex items-center justify-between mt-3 text-ink-faint max-w-xs">
          <MessageCircle class="h-4 w-4" />
          <Repeat2 class="h-4 w-4" />
          <Heart class="h-4 w-4" />
          <Bookmark class="h-4 w-4" />
        </div>
      </div>
    </div>
  </div>

{:else if pid === 'instagram'}
  <div class="rounded-xl border border-line bg-canvas overflow-hidden">
    <div class="flex items-center gap-2.5 px-4 py-3">
      <div class="h-7 w-7 rounded-full bg-raised border border-line"></div>
      <span class="text-sm font-semibold">yourhandle</span>
      <span class="ml-auto text-ink-faint"><Ellipsis class="h-4 w-4" /></span>
    </div>
    <div class="aspect-square bg-raised grid place-items-center">
      {#if first}
        {#if first.kind === 'image'}
          <img src={first.url} alt="" class="w-full h-full object-cover" />
        {:else}
          <video src={first.url} class="w-full h-full object-cover"></video>
        {/if}
      {:else}
        <span class="text-ink-faint text-sm">No media</span>
      {/if}
    </div>
    <div class="p-4">
      <div class="flex items-center gap-4">
        <Heart class="h-5 w-5" />
        <MessageCircle class="h-5 w-5" />
        <Send class="h-5 w-5" />
        <Bookmark class="h-5 w-5 ml-auto" />
      </div>
      <p class="text-sm mt-3 whitespace-pre-wrap break-words">
        <span class="font-semibold">yourhandle</span> {caption}
      </p>
    </div>
  </div>

{:else if pid === 'threads'}
  <div class="rounded-xl border border-line bg-canvas p-4">
    <div class="flex items-start gap-3">
      <div class="h-9 w-9 rounded-full bg-raised border border-line shrink-0"></div>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2 text-sm">
          <span class="font-semibold">yourhandle</span>
          <span class="text-ink-faint">now</span>
          <span class="ml-auto text-ink-faint"><Ellipsis class="h-4 w-4" /></span>
        </div>
        <p class="text-[15px] mt-1 whitespace-pre-wrap break-words">{caption}</p>
        {#each media as m (m.url)}
          {#if m.kind === 'image'}
            <img src={m.url} alt="" class="mt-3 rounded-xl border border-line max-h-56 object-cover" />
          {:else}
            <video src={m.url} class="mt-3 rounded-xl border border-line max-h-56"></video>
          {/if}
        {/each}
        <div class="flex items-center gap-5 mt-3 text-ink-faint">
          <Heart class="h-4 w-4" />
          <MessageCircle class="h-4 w-4" />
          <Repeat2 class="h-4 w-4" />
          <Send class="h-4 w-4" />
        </div>
      </div>
    </div>
  </div>

{:else if pid === 'facebook'}
  <div class="rounded-xl border border-line bg-canvas p-4">
    <div class="flex items-center gap-3">
      <div class="h-9 w-9 rounded-full bg-raised border border-line"></div>
      <div>
        <div class="text-sm font-semibold">Your Name</div>
        <div class="text-xs text-ink-faint">now · 🌐</div>
      </div>
    </div>
    <p class="text-[15px] mt-3 whitespace-pre-wrap break-words">{caption}</p>
    {#if first}
      {#if first.kind === 'image'}
        <img src={first.url} alt="" class="mt-3 rounded-lg border border-line w-full object-cover" />
      {:else}
        <video src={first.url} class="mt-3 rounded-lg border border-line w-full"></video>
      {/if}
    {/if}
    <div class="flex items-center gap-2 mt-3 text-ink-faint text-xs">
      <span>👍 ❤️</span>
      <span>You and 0 others</span>
    </div>
  </div>

{:else}
  <!-- tiktok -->
  <div class="rounded-xl border border-line bg-canvas overflow-hidden max-w-[200px] mx-auto">
    <div class="relative aspect-[9/16] bg-raised">
      {#if first}
        {#if first.kind === 'image'}
          <img src={first.url} alt="" class="w-full h-full object-cover" />
        {:else}
          <video src={first.url} class="w-full h-full object-cover"></video>
        {/if}
      {:else}
        <span class="text-ink-faint text-sm">No media</span>
      {/if}
      <div class="absolute right-2 bottom-16 flex flex-col items-center gap-3 text-white">
        <Heart class="h-6 w-6" />
        <MessageCircle class="h-6 w-6" />
        <Send class="h-6 w-6" />
      </div>
      <div class="absolute left-3 right-8 bottom-6">
        <div class="text-sm font-semibold text-white">@yourhandle</div>
        <p class="text-xs text-white/80 line-clamp-3 whitespace-pre-wrap break-words">{caption}</p>
      </div>
    </div>
  </div>
{/if}
