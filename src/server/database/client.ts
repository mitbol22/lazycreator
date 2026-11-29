import { Database } from 'bun:sqlite';
import { drizzle } from 'drizzle-orm/bun-sqlite';
import { PATHS, ensureDataDirs } from '../../lib/config';

ensureDataDirs();

const sqlite = new Database(PATHS.dbFile, { create: true });
sqlite.exec('PRAGMA journal_mode = WAL;');
sqlite.exec('PRAGMA foreign_keys = ON;');

export const db = drizzle(sqlite);
