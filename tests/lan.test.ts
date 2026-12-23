import { test, expect } from 'bun:test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('getLanIPs returns only non-internal IPv4 addresses', async () => {
  process.env.LAZYCREATOR_DATA_DIR = mkdtempSync(join(tmpdir(), 'lazycreator-lan-'));
  const { getLanIPs } = await import('../src/lib/config');
  const ips = getLanIPs();
  expect(Array.isArray(ips)).toBe(true);
  for (const ip of ips) {
    expect(ip).toMatch(/^\d{1,3}(\.\d{1,3}){3}$/);
    expect(ip.startsWith('127.')).toBe(false);
  }
});
