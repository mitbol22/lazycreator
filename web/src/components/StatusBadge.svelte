<script lang="ts">
  import type { PostStatus } from '../lib/types';

  let { status }: { status: PostStatus } = $props();

  const styles: Record<PostStatus, string> = {
    draft: 'text-ink-soft bg-raised border-line',
    ready: 'text-sky-300 bg-sky-500/10 border-sky-500/20',
    scheduled: 'text-violet-300 bg-violet-500/10 border-violet-500/20',
    published: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
    failed: 'text-red-300 bg-red-500/10 border-red-500/20',
    archived: 'text-ink-faint bg-raised border-line',
  };
</script>

<span
  class="inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize {styles[status]}"
>
  {status}
</span>
