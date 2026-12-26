import 'server-only';
import { Database } from 'bun:sqlite';
import { mkdirSync } from 'node:fs';
import { migrate } from './migrate';

const g = globalThis as unknown as { __db?: Database };
export function db(): Database {
  if (!g.__db) {
    mkdirSync('data/uploads', { recursive: true });
    g.__db = new Database('data/app.db', { create: true });
    migrate(g.__db);
  }
  return g.__db;
}
