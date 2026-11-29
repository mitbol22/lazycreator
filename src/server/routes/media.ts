import { Hono } from 'hono';
import { db } from '../database/client';
import { media } from '../database/schema';
import { eq } from 'drizzle-orm';
import { resolveMediaPath, deleteMediaFile } from '../storage/media';

export const mediaRouter = new Hono();

// Serve the raw file
mediaRouter.get('/:id/file', (c) => {
  const id = Number(c.req.param('id'));
  const row = db.select().from(media).where(eq(media.id, id)).get();
  if (!row) return c.json({ error: 'not found' }, 404);

  const file = Bun.file(resolveMediaPath(row.localPath));
  return new Response(file, {
    headers: {
      'Content-Type': row.mimeType,
      'Content-Length': String(row.sizeBytes),
    },
  });
});

// Delete a media record + its file
mediaRouter.delete('/:id', (c) => {
  const id = Number(c.req.param('id'));
  const row = db.select().from(media).where(eq(media.id, id)).get();
  if (!row) return c.json({ error: 'not found' }, 404);

  deleteMediaFile(row.localPath);
  db.delete(media).where(eq(media.id, id)).run();
  return c.json({ deleted: true });
});
