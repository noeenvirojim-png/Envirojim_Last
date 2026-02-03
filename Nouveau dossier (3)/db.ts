/**
 * Database Connection Module
 * 
 * This module provides a connection pool to the PostgreSQL database
 * and a query helper function for executing SQL queries.
 * 
 * Uses Supabase's PostgreSQL connection string from environment variables.
 */

import { Pool, QueryResult, QueryResultRow } from 'pg';

// Create a connection pool
// In production, this will use Supabase's connection pooler
let pool: Pool | null = null;

function getPool(): Pool {
    if (!pool) {
        const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;

        if (!connectionString) {
            throw new Error(
                'Database connection string not found. ' +
                'Please set POSTGRES_URL or DATABASE_URL environment variable.'
            );
        }

        pool = new Pool({
            connectionString,
            max: 20, // Maximum number of clients in the pool
            idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
            connectionTimeoutMillis: 10000, // Return an error after 10 seconds if connection could not be established
        });

        // Handle pool errors
        pool.on('error', (err) => {
            console.error('Unexpected error on idle database client', err);
        });
    }

    return pool;
}

/**
 * Execute a parameterized SQL query
 * 
 * @param text - SQL query string with $1, $2, etc. placeholders
 * @param params - Array of parameters to bind to the query
 * @returns Promise resolving to array of rows
 * 
 * @example
 * const users = await query<User>('SELECT * FROM users WHERE id = $1', [userId]);
 */
export async function query<T extends QueryResultRow = any>(
    text: string,
    params?: any[]
): Promise<T[]> {
    const client = getPool();

    try {
        const result: QueryResult<T> = await client.query(text, params);
        return result.rows;
    } catch (error) {
        console.error('Database query error:', error);
        console.error('Query:', text);
        console.error('Params:', params);
        throw error;
    }
}

/**
 * Execute a query and return the first row or null
 * 
 * @param text - SQL query string
 * @param params - Query parameters
 * @returns Promise resolving to first row or null
 */
export async function queryOne<T extends QueryResultRow = any>(
    text: string,
    params?: any[]
): Promise<T | null> {
    const rows = await query<T>(text, params);
    return rows.length > 0 ? rows[0] : null;
}

/**
 * Execute a query within a transaction
 * 
 * @param callback - Async function that receives a query function bound to the transaction
 * @returns Promise resolving to the callback's return value
 */
export async function transaction<T>(
    callback: (txQuery: typeof query) => Promise<T>
): Promise<T> {
    const client = await getPool().connect();

    try {
        await client.query('BEGIN');

        // Create a query function bound to this transaction client
        const txQuery = async <R extends QueryResultRow = any>(
            text: string,
            params?: any[]
        ): Promise<R[]> => {
            const result: QueryResult<R> = await client.query(text, params);
            return result.rows;
        };

        const result = await callback(txQuery);
        await client.query('COMMIT');
        return result;
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Transaction error:', error);
        throw error;
    } finally {
        client.release();
    }
}

/**
 * Close the database pool
 * Should be called when shutting down the application
 */
export async function closePool(): Promise<void> {
    if (pool) {
        await pool.end();
        pool = null;
    }
}

/**
 * Test database connection
 * Useful for health checks
 */
export async function testConnection(): Promise<boolean> {
    try {
        const result = await query('SELECT NOW() as current_time');
        return result.length > 0;
    } catch (error) {
        console.error('Database connection test failed:', error);
        return false;
    }
}
