import { Hono } from 'hono';
import { serveStatic } from 'hono/bun';
import { CONFIG, getLanIPs } from '../lib/config';
import { postsRouter } from './routes/posts';
import { mediaRouter } from './routes/media';
import { platformsRouter } from './routes/platforms';
import { scheduleRouter } from './routes/schedule';
import { historyRouter } from './routes/history';

export const app = new Hono();

app.get('/api/health', (c) => c.json({ ok: true, at: Date.now() }));

app.get('/api/network', (c) => {
  const urls = getLanIPs().map((ip) => `http://${ip}:${CONFIG.port}`);
  return c.json({
    lan: CONFIG.lan,
    host: CONFIG.host,
    port: CONFIG.port,
    localUrl: `http://127.0.0.1:${CONFIG.port}`,
    urls,
  });
});

app.route('/api/platforms', platformsRouter);
app.route('/api/posts', postsRouter);
app.route('/api/media', mediaRouter);
app.route('/api/schedule', scheduleRouter);
app.route('/api/history', historyRouter);

// Unknown API endpoints → 404 JSON (never the SPA shell)
app.all('/api/*', (c) => c.json({ error: 'not found' }, 404));

// Serve the built Svelte SPA (production).
app.use('/*', serveStatic({ root: './web/dist' }));
app.get('*', serveStatic({ path: './web/dist/index.html' }));
