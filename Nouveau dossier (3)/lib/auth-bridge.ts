import { createClient } from '@/lib/supabase/server';
import { query } from '@/db';
import { User } from '@/types/schema';

/**
 * Authentication Bridge: Connects Supabase Auth to Internal Users Table
 * 
 * This module ensures that Supabase Auth users are properly linked to
 * the internal `users` table for RBAC and data isolation.
 */

/**
 * Get the current authenticated user from Supabase session
 * and fetch their full User record from the database
 */
export async function getCurrentUserFromSession(): Promise<User | null> {
    const supabase = createClient();

    // Get Supabase Auth user
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
        return null;
    }

    // Fetch full user record from database
    const users = await query<User>(
        'SELECT * FROM users WHERE id = $1 AND is_active = true',
        [authUser.id]
    );

    if (users.length === 0) {
        // User exists in Supabase Auth but not in our database
        // This shouldn't happen in production, but we'll handle it gracefully
        console.error(`User ${authUser.id} exists in Supabase but not in users table`);
        return null;
    }

    return users[0];
}

/**
 * Get user ID from current session (lighter weight, just returns ID)
 */
export async function getCurrentUserId(): Promise<string | null> {
    const supabase = createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
        return null;
    }

    return user.id;
}

/**
 * Verify that a Supabase Auth user has a corresponding record in users table
 * Used during login/signup flow
 */
export async function ensureUserExists(authUserId: string): Promise<boolean> {
    const users = await query<User>(
        'SELECT id FROM users WHERE id = $1',
        [authUserId]
    );

    return users.length > 0;
}

/**
 * Get user's organization ID
 */
export async function getCurrentUserOrgId(): Promise<string | null> {
    const user = await getCurrentUserFromSession();
    return user?.org_id || null;
}

/**
 * Check if current user has a specific role
 */
export async function hasRole(role: string | string[]): Promise<boolean> {
    const user = await getCurrentUserFromSession();
    if (!user) return false;

    const roles = Array.isArray(role) ? role : [role];
    return roles.includes(user.role);
}

/**
 * Check if current user is admin (any admin role)
 */
export async function isAdmin(): Promise<boolean> {
    return hasRole(['SUPER_ADMIN', 'SUPPORT_ADMIN', 'ORG_ADMIN']);
}

/**
 * Check if current user is super admin
 */
export async function isSuperAdmin(): Promise<boolean> {
    return hasRole('SUPER_ADMIN');
}
