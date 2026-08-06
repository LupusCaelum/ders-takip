import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema'
import { join } from 'node:path'

let db: ReturnType<typeof drizzle<typeof schema>> | null = null

export function useDb() {
  if (!db) {
    const sqlite = new Database(join(process.cwd(), 'data', 'ders-takip.db'))
    sqlite.pragma('journal_mode = WAL')
    db = drizzle(sqlite, { schema })
  }
  return db
}
