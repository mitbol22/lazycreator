import { homedir, networkInterfaces } from 'node:os';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';

/**
 * Resolve the LazyCreator data directory.
 * All user data (database, media, exports, logs, backups) lives here,
 * separate from the source code. Override with LAZYCREATOR_DATA_DIR.
 */
function defaultDataDir(): string {
  if (process.platform === 'darwin') {
    return join(homedir(), 'Library', 'Application Support', 'LazyCreator');
  }
  if (process.platform === 'win32') {
    const appData = process.env.APPDATA ?? join(homedir(), 'AppData', 'Roaming');
    return join(appData, 'LazyCreator');
  }
  const xdg = process.env.XDG_DATA_HOME ?? join(homedir(), '.local', 'share');
  return join(xdg, 'lazycreator');
}

export const DATA_DIR = process.env.LAZYCREATOR_DATA_DIR ?? defaultDataDir();

const DIRS = {
  database: join(DATA_DIR, 'database'),
  mediaRoot: join(DATA_DIR, 'media'),
  images: join(DATA_DIR, 'media', 'images'),
  videos: join(DATA_DIR, 'media', 'videos'),
  thumbnails: join(DATA_DIR, 'media', 'thumbnails'),
  exports: join(DATA_DIR, 'exports'),
  logs: join(DATA_DIR, 'logs'),
  backups: join(DATA_DIR, 'backups'),
} as const;

export const PATHS = {
  ...DIRS,
  dbFile: join(DATA_DIR, 'database', 'lazycreator.db'),
} as const;

export function ensureDataDirs(): void {
  for (const dir of Object.values(DIRS)) {
    mkdirSync(dir, { recursive: true });
  }
}

/**
 * The server host.
 * - Default `127.0.0.1`: localhost only (safe).
 * - Pass `--lan` (or set LAZYCREATOR_HOST=0.0.0.0) to expose on the local network
 *   so a phone on the same Wi-Fi can reach it.
 */
const args = process.argv.slice(2);
const lanRequested = args.includes('--lan') || process.env.LAZYCREATOR_HOST === '0.0.0.0';

export const CONFIG = {
  host: lanRequested ? '0.0.0.0' : (process.env.LAZYCREATOR_HOST ?? '127.0.0.1'),
  port: Number(process.env.LAZYCREATOR_PORT ?? 3000),
  lan: lanRequested,
} as const;

/** All IPv4 addresses on non-internal interfaces (e.g. `192.168.1.5`). */
export function getLanIPs(): string[] {
  const result: string[] = [];
  const ifaces = networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const net of ifaces[name] ?? []) {
      if (net.family === 'IPv4' && !net.internal) {
        result.push(net.address);
      }
    }
  }
  return result;
}
