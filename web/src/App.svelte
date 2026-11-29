<script lang="ts">
  import type { Component } from 'svelte';
  import { Sparkles, MessageCircle } from '@lucide/svelte';
  import { FEEDBACK_URL } from './lib/links';
  import Sidebar from './components/Sidebar.svelte';
  import MobileNav from './components/MobileNav.svelte';
  import Dashboard from './routes/Dashboard.svelte';
  import Library from './routes/Library.svelte';
  import Composer from './routes/Composer.svelte';
  import Calendar from './routes/Calendar.svelte';
  import History from './routes/History.svelte';
  import Publish from './routes/Publish.svelte';

  const routes: Record<string, Component> = {
    '/dashboard': Dashboard,
    '/library': Library,
    '/composer': Composer,
    '/calendar': Calendar,
    '/history': History,
  };

  function fullPath(): string {
    const h = location.hash.replace(/^#/, '');
    return h || '/dashboard';
  }

  function match(p: string): Component {
    if (p.startsWith('/publish/')) return Publish;
    if (p.startsWith('/composer/')) return Composer;
    return routes[p] ?? Dashboard;
  }

  function navKey(p: string): string {
    if (p.startsWith('/publish/')) return '/library';
    if (p.startsWith('/composer/')) return '/composer';
    return p in routes ? p : '/dashboard';
  }

  let path = $state(fullPath());

  window.addEventListener('hashchange', () => {
    path = fullPath();
  });

  const Page = $derived(match(path));
  const active = $derived(navKey(path));
</script>

<div class="flex h-screen bg-canvas text-ink">
  <Sidebar path={active} />

  <div class="flex-1 min-w-0 flex flex-col">
    <header class="md:hidden flex items-center gap-2.5 px-4 h-14 border-b border-line bg-canvas shrink-0">
      <div class="h-7 w-7 rounded-lg bg-accent grid place-items-center text-white shrink-0">
        <Sparkles class="h-4 w-4" />
      </div>
      <div class="text-[15px] font-semibold tracking-tight">LazyCreator</div>
      <a href={FEEDBACK_URL} target="_blank" class="ml-auto text-ink-faint hover:text-ink transition-colors" title="Give feedback">
        <MessageCircle class="h-5 w-5" />
      </a>
    </header>

    <main class="flex-1 min-h-0 overflow-y-auto">
      <div class="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
        {#key path}
          <Page />
        {/key}
      </div>
    </main>

    <MobileNav path={active} />
  </div>
</div>
