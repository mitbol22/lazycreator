import { test, expect } from 'bun:test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('resolveMediaPath joins stored paths under the media root', async () => {
  process.env.LAZYCREATOR_DATA_DIR = mkdtempSync(join(tmpdir(), 'lazycreator-media-'));
  const { resolveMediaPath } = await import('../src/server/storage/media');
  const { PATHS } = await import('../src/lib/config');
  expect(resolveMediaPath(join('images', 'a.jpg'))).toBe(join(PATHS.images, 'a.jpg'));
  expect(resolveMediaPath(join('videos', 'b.mp4'))).toBe(join(PATHS.videos, 'b.mp4'));
});
