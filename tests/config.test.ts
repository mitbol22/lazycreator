import { test, expect } from 'bun:test';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('ensureDataDirs creates the data directory tree', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'lc-config-'));
  const dataDir = join(tmp, 'data');
  process.env.LAZYCREATOR_DATA_DIR = dataDir;
  try {
    const { DATA_DIR, PATHS, ensureDataDirs } = await import('../src/lib/config');
    expect(DATA_DIR).toBe(dataDir);
    expect(PATHS.dbFile).toBe(join(dataDir, 'database', 'lazycreator.db'));
    ensureDataDirs();
    expect(existsSync(PATHS.images)).toBe(true);
    expect(existsSync(PATHS.backups)).toBe(true);
  } finally {
    delete process.env.LAZYCREATOR_DATA_DIR;
    rmSync(tmp, { recursive: true, force: true });
  }
});
