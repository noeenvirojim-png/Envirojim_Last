import { Pool } from 'pg';

let pool: Pool;

if (!process.env.POSTGRES_URL) {
    // In dev/build, we might not have the DB yet. 
    // We allow the build to proceed but runtime will fail if not configured.
    console.warn('POSTGRES_URL not set');
}

export function getDb() {
    if (!pool) {
        pool = new Pool({
            connectionString: process.env.POSTGRES_URL,
            max: 20, // Connection pool size
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 2000,
        });
    }
    return pool;
}

export async function query<T extends any>(text: string, params?: any[]) {
    const client = await getDb().connect();
    try {
        const res = await client.query(text, params);
        return res.rows as T[];
    } finally {
        client.release();
    }
}
