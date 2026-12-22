import 'server-only';
import { Pool } from 'pg';
const g = globalThis as unknown as { pool?: Pool };
export const pool = (g.pool ??= new Pool({ connectionString: process.env.KISAI_DB_URL, ssl: { rejectUnauthorized: false }, max: 4, idleTimeoutMillis: 20000 }));
export const q = async <T,>(sql: string, v: unknown[] = []) => (await pool.query(sql, v)).rows as T[];
