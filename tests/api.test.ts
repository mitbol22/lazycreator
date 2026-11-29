import { test, expect, beforeAll, afterAll } from 'bun:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let app: { fetch: (req: Request) => Promise<Response> };
let tmp: string;

beforeAll(async () => {
  // Run the app against an isolated temp data directory.
  tmp = mkdtempSync(join(tmpdir(), 'lazycreator-test-'));
  process.env.LAZYCREATOR_DATA_DIR = tmp;

  await import('../src/server/database/migrate');
  await import('../src/server/database/seed');

  const mod = await import('../src/server/app');
  app = mod.app;
});

afterAll(() => {
  try {
    rmSync(tmp, { recursive: true, force: true });
  } catch {
    /* ignore cleanup errors */
  }
});

const base = 'http://test';

test('health check', async () => {
  const res = await app.fetch(new Request(`${base}/api/health`));
  expect(res.status).toBe(200);
  const body = await res.json();
  expect(body.ok).toBe(true);
});

test('lists seeded platforms', async () => {
  const res = await app.fetch(new Request(`${base}/api/platforms`));
  expect(res.status).toBe(200);
  const body = await res.json();
  expect(body.map((p: { id: string }) => p.id).sort()).toEqual([
    'facebook',
    'instagram',
    'threads',
    'tiktok',
    'x',
  ]);
});

test('create, list, and read a post', async () => {
  const create = await app.fetch(
    new Request(`${base}/api/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test', originalCaption: 'Hello world' }),
    }),
  );
  expect(create.status).toBe(201);
  const post = await create.json();
  expect(post.originalCaption).toBe('Hello world');

  const list = await app.fetch(new Request(`${base}/api/posts`));
  const listBody = await list.json();
  expect(listBody.length).toBe(1);

  const detail = await app.fetch(new Request(`${base}/api/posts/${post.id}`));
  const detailBody = await detail.json();
  expect(detailBody.id).toBe(post.id);
  expect(detailBody.platforms).toEqual([]);
});

test('sets platforms and captions on a post', async () => {
  const create = await app.fetch(
    new Request(`${base}/api/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalCaption: 'crosspost' }),
    }),
  );
  const post = await create.json();

  const platforms = await app.fetch(
    new Request(`${base}/api/posts/${post.id}/platforms`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platformIds: ['x', 'instagram'] }),
    }),
  );
  expect((await platforms.json()).length).toBe(2);

  const captions = await app.fetch(
    new Request(`${base}/api/posts/${post.id}/captions`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ captions: [{ platformId: 'x', text: 'tweet' }] }),
    }),
  );
  const captionsBody = await captions.json();
  expect(captionsBody.length).toBe(1);
  expect(captionsBody[0].text).toBe('tweet');
});

test('schedule and cancel a post', async () => {
  const create = await app.fetch(
    new Request(`${base}/api/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalCaption: 'scheduled' }),
    }),
  );
  const post = await create.json();

  const future = Date.now() + 3_600_000;
  const schedule = await app.fetch(
    new Request(`${base}/api/schedule/posts/${post.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scheduledAtMs: future }),
    }),
  );
  expect(schedule.status).toBe(201);
  const sched = await schedule.json();

  const cancel = await app.fetch(new Request(`${base}/api/schedule/${sched.id}`, { method: 'DELETE' }));
  expect((await cancel.json()).status).toBe('cancelled');
});

test('records a manual publish result', async () => {
  const create = await app.fetch(
    new Request(`${base}/api/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalCaption: 'publish me' }),
    }),
  );
  const post = await create.json();

  const pub = await app.fetch(
    new Request(`${base}/api/history/posts/${post.id}/publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platformId: 'instagram', result: 'success' }),
    }),
  );
  expect(pub.status).toBe(201);

  const history = await app.fetch(new Request(`${base}/api/history`));
  const historyBody = await history.json();
  expect(historyBody.length).toBe(1);
  expect(historyBody[0].result).toBe('success');
});

test('unknown api route returns 404', async () => {
  const res = await app.fetch(new Request(`${base}/api/nope`));
  expect(res.status).toBe(404);
});
