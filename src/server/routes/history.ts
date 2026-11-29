import { Hono } from 'hono';
import { db } from '../database/client';
import { publishingHistory, postPlatforms } from '../database/schema';
import { eq, and, desc } from 'drizzle-orm';

export const historyRouter = new Hono();

// Publishing history (most recent first)
historyRouter.get('/', (c) => {
  return c.json(db.select().from(publishingHistory).orderBy(desc(publishingHistory.createdAtMs)).all());
});

// Record a manual publishing result for a post on a platform
historyRouter.post('/posts/:id/publish', async (c) => {
  const postId = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => ({}));
  const platformId = String(body?.platformId ?? '');
  if (!platformId) return c.json({ error: 'platformId is required' }, 400);

  const result =
    body?.result === 'failure' ? 'failure' : body?.result === 'recorded' ? 'recorded' : 'success';

  const row = db
    .insert(publishingHistory)
    .values({
      postId,
      platformId,
      attempt: 'manual',
      result,
      message: typeof body?.message === 'string' ? body.message : null,
      externalId: typeof body?.externalId === 'string' ? body.externalId : null,
      createdAtMs: Date.now(),
    })
    .returning()
    .get();

  const nextStatus = result === 'success' ? 'published' : result === 'failure' ? 'failed' : 'manual';
  db.update(postPlatforms)
    .set({ status: nextStatus })
    .where(and(eq(postPlatforms.postId, postId), eq(postPlatforms.platformId, platformId)))
    .run();

  return c.json(row, 201);
});
