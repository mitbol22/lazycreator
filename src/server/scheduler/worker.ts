import { db } from '../database/client';
import { scheduledPosts } from '../database/schema';
import { eq, and, lte } from 'drizzle-orm';

/** How long after a scheduled time we still consider a job "on time" before marking it missed. */
const GRACE_MS = 60_000;

/**
 * On startup, find scheduled jobs that were due while the app was closed and
 * mark them `missed` (do NOT blindly publish). The user reviews these and
 * decides how to proceed. Mirrors the recovery requirement in IDEA.md.
 */
export function recoverMissedSchedules(): number {
  const cutoff = Date.now() - GRACE_MS;
  const overdue = db
    .select()
    .from(scheduledPosts)
    .where(and(eq(scheduledPosts.status, 'pending'), lte(scheduledPosts.scheduledAtMs, cutoff)))
    .all();

  for (const s of overdue) {
    db.update(scheduledPosts).set({ status: 'missed' }).where(eq(scheduledPosts.id, s.id)).run();
    console.log(`[scheduler] marked schedule #${s.id} (post ${s.postId}) as missed`);
  }
  return overdue.length;
}

/**
 * Start the local scheduler. Runs a tick every minute (Bun.cron is minute-granular).
 * Actual publishing via platform APIs lands in Phase 3; until then the tick
 * only observes due jobs.
 */
export function startScheduler(): void {
  const missed = recoverMissedSchedules();
  if (missed > 0) {
    console.log(`[scheduler] recovered ${missed} missed schedule(s) for review`);
  }

  console.log('[scheduler] registering cron (every minute)');
  Bun.cron('* * * * *', () => {
    // Manual-only model: when a scheduled time passes, mark it "missed" (a due
    // reminder). The user then completes the post via the Publish screen.
    const newlyMissed = recoverMissedSchedules();
    if (newlyMissed > 0) {
      console.log(`[scheduler] ${newlyMissed} schedule(s) now due`);
    }
  });
}
