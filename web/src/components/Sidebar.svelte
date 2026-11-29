<script lang="ts">
  import { Sparkles } from '@lucide/svelte';
  import { NAV_ITEMS } from '../lib/nav';

  let { path }: { path: string } = $props();
</script>

<aside class="hidden md:flex w-60 shrink-0 h-screen sticky top-0 flex-col border-r border-line bg-canvas">
  <div class="flex items-center gap-2.5 px-5 h-16 border-b border-line">
    <div class="h-7 w-7 rounded-lg bg-accent grid place-items-center text-white shrink-0">
      <Sparkles class="h-4 w-4" />
    </div>
    <div class="leading-tight">
      <div class="text-[15px] font-semibold tracking-tight">LazyCreator</div>
      <div class="text-[11px] text-ink-faint">Create once. Publish everywhere.</div>
    </div>
  </div>

  <nav class="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
    {#each NAV_ITEMS as item (item.href)}
      {@const Icon = item.icon}
      <a
        href={'#' + item.href}
        class="group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors
          {path === item.href
            ? 'bg-raised text-ink'
            : 'text-ink-soft hover:text-ink hover:bg-raised/50'}"
      >
        <Icon
          class="h-[18px] w-[18px] {path === item.href
            ? 'text-accent'
            : 'text-ink-faint group-hover:text-ink-soft'}"
        />
        {item.label}
      </a>
    {/each}
  </nav>

  <div class="px-5 py-4 border-t border-line text-[11px] text-ink-faint">
    Local-first · v0.1.0
  </div>
</aside>
