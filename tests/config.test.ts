import { test, expect } from 'bun:test';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('ensureDataDirs creates the data folders and is idempotent', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'lazycreator-config-'));
  process.env.LAZYCREATOR_DATA_DIR = tmp;
  try {
    const { ensureDataDirs, PATHS, DATA_DIR } = await import('../src/lib/config');
    expect(DATA_DIR).toBe(tmp);
    ensureDataDirs();
    ensureDataDirs();
    for (const dir of [PATHS.database, PATHS.images, PATHS.videos, PATHS.thumbnails, PATHS.exports, PATHS.logs, PATHS.backups]) {
      expect(existsSync(dir)).toBe(true);
    }
    expect(PATHS.dbFile).toBe(join(tmp, 'database', 'lazycreator.db'));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
