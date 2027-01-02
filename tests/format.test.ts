import { test, expect } from 'bun:test';
import { fmtBytes } from '../web/src/lib/format';

test('fmtBytes picks B, KB or MB by size', () => {
  expect(fmtBytes(0)).toBe('0 B');
  expect(fmtBytes(1023)).toBe('1023 B');
  expect(fmtBytes(1536)).toBe('1.5 KB');
  expect(fmtBytes(5 * 1024 * 1024)).toBe('5.0 MB');
});
