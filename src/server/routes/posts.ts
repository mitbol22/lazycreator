import { Hono } from 'hono';
import { db } from '../database/client';
import {
  posts,
  media,
  captions,
  postPlatforms,
  scheduledPosts,
} from '../database/schema';
import { eq, desc } from 'drizzle-orm';
import { saveMedia, deleteMediaFile, type MediaKind } from '../storage/media';

export const postsRouter = new Hono();

// List posts (optionally filtered by ?status=)
postsRouter.get('/', (c) => {
  const status = c.req.query('status');
  const q = db.select().from(posts).$dynamic();
  if (status) q.where(eq(posts.status, status as never));
  return c.json(q.orderBy(desc(posts.updatedAtMs)).all());
});

// Create a post
postsRouter.post('/', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const originalCaption = typeof body?.originalCaption === 'string' ? body.originalCaption : '';
  const title = typeof body?.title === 'string' ? body.title : null;
  const now = Date.now();
  const row = db
    .insert(posts)
    .values({ title, originalCaption, status: 'draft', createdAtMs: now, updatedAtMs: now })
    .returning()
    .get();
  return c.json(row, 201);
});

// Post detail (with media, captions, platforms, schedule)
postsRouter.get('/:id', (c) => {
  const id = Number(c.req.param('id'));
  const post = db.select().from(posts).where(eq(posts.id, id)).get();
  if (!post) return c.json({ error: 'not found' }, 404);

  const mediaRows = db.select().from(media).where(eq(media.postId, id)).all();
  const captionRows = db.select().from(captions).where(eq(captions.postId, id)).all();
  const platformRows = db.select().from(postPlatforms).where(eq(postPlatforms.postId, id)).all();
  const schedule = db.select().from(scheduledPosts).where(eq(scheduledPosts.postId, id)).get();

  return c.json({ ...post, media: mediaRows, captions: captionRows, platforms: platformRows, schedule: schedule ?? null });
});

// Update a post
postsRouter.patch('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => ({}));
  const patch: Record<string, unknown> = { updatedAtMs: Date.now() };
  if (typeof body.title === 'string') patch.title = body.title;
  if (typeof body.originalCaption === 'string') patch.originalCaption = body.originalCaption;
  if (typeof body.status === 'string') patch.status = body.status;
  const row = db.update(posts).set(patch).where(eq(posts.id, id)).returning().get();
  if (!row) return c.json({ error: 'not found' }, 404);
  return c.json(row);
});

// Delete a post (cascades to child rows; also removes files from disk)
postsRouter.delete('/:id', (c) => {
  const id = Number(c.req.param('id'));
  const mediaRows = db.select().from(media).where(eq(media.postId, id)).all();
  for (const m of mediaRows) deleteMediaFile(m.localPath);
  const deleted = db.delete(posts).where(eq(posts.id, id)).returning().get();
  if (!deleted) return c.json({ error: 'not found' }, 404);
  return c.json({ deleted: true });
});

// ---- media (list + upload) ----

postsRouter.get('/:id/media', (c) => {
  const id = Number(c.req.param('id'));
  return c.json(db.select().from(media).where(eq(media.postId, id)).orderBy(desc(media.createdAtMs)).all());
});

postsRouter.post('/:id/media', async (c) => {
  const id = Number(c.req.param('id'));
  const post = db.select().from(posts).where(eq(posts.id, id)).get();
  if (!post) return c.json({ error: 'not found' }, 404);

  const form = await c.req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return c.json({ error: 'multipart field "file" is required' }, 400);

  const kindInput = form.get('kind');
  const kind: MediaKind = kindInput === 'video' ? 'video' : 'image';
  const saved = saveMedia(file, kind);

  const row = db
    .insert(media)
    .values({ postId: id, kind, ...saved, createdAtMs: Date.now() })
    .returning()
    .get();
  return c.json(row, 201);
});

// ---- captions (per-platform variants) ----

postsRouter.get('/:id/captions', (c) => {
  const id = Number(c.req.param('id'));
  return c.json(db.select().from(captions).where(eq(captions.postId, id)).all());
});

postsRouter.put('/:id/captions', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => ({}));
  const entries: Array<{ platformId: string; text: string }> = Array.isArray(body?.captions)
    ? body.captions
    : [];

  db.delete(captions).where(eq(captions.postId, id)).run();
  for (const e of entries) {
    if (e?.platformId && typeof e.text === 'string') {
      db.insert(captions).values({ postId: id, platformId: e.platformId, text: e.text }).run();
    }
  }
  return c.json(db.select().from(captions).where(eq(captions.postId, id)).all());
});

// ---- selected platforms ----

postsRouter.get('/:id/platforms', (c) => {
  const id = Number(c.req.param('id'));
  return c.json(db.select().from(postPlatforms).where(eq(postPlatforms.postId, id)).all());
});

postsRouter.put('/:id/platforms', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json().catch(() => ({}));
  const platformIds: string[] = Array.isArray(body?.platformIds) ? body.platformIds : [];
  const now = Date.now();

  db.delete(postPlatforms).where(eq(postPlatforms.postId, id)).run();
  for (const platformId of platformIds) {
    db.insert(postPlatforms).values({ postId: id, platformId, status: 'pending', createdAtMs: now }).run();
  }
  return c.json(db.select().from(postPlatforms).where(eq(postPlatforms.postId, id)).all());
});
