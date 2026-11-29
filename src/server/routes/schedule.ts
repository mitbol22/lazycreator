import { Hono } from 'hono';
import { db } from '../database/client';
import { scheduledPosts, posts } from '../database/schema';
import { eq, and, desc } from 'drizzle-orm';

export const scheduleRouter = new Hono();

// List all scheduled jobs (most recent first)
scheduleRouter.get('/', (c) => {
  return c.json(db.select().from(scheduledPosts).orderBy(desc(scheduledPosts.scheduledAtMs)).all());
});

// Schedule a post
scheduleRouter.post('/posts/:id', async (c) => {
  const postId = Number(c.req.param('id'));
  const post = db.select().from(posts).where(eq(posts.id, postId)).get();
  if (!post) return c.json({ error: 'not found' }, 404);

  const body = await c.req.json().catch(() => ({}));
  const scheduledAtMs = Number(body?.scheduledAtMs);
  if (!Number.isFinite(scheduledAtMs) || scheduledAtMs <= Date.now()) {
    return c.json({ error: 'scheduledAtMs must be a future timestamp (ms)' }, 400);
  }

  // Cancel any existing pending schedule for this post (one schedule at a time).
  db.update(scheduledPosts)
    .set({ status: 'cancelled' })
    .where(and(eq(scheduledPosts.postId, postId), eq(scheduledPosts.status, 'pending')))
    .run();

  const row = db
    .insert(scheduledPosts)
    .values({
      postId,
      scheduledAtMs,
      timezone: typeof body?.timezone === 'string' ? body.timezone : 'local',
      status: 'pending',
      createdAtMs: Date.now(),
    })
    .returning()
    .get();

  db.update(posts).set({ status: 'scheduled', updatedAtMs: Date.now() }).where(eq(posts.id, postId)).run();
  return c.json(row, 201);
});

// Cancel a scheduled job
scheduleRouter.delete('/:id', (c) => {
  const id = Number(c.req.param('id'));
  const row = db.update(scheduledPosts).set({ status: 'cancelled' }).where(eq(scheduledPosts.id, id)).returning().get();
  if (!row) return c.json({ error: 'not found' }, 404);
  return c.json(row);
});
