import { query } from '@/db';
import { Machine } from '@/types/schema';
import { getCurrentUser } from '@/lib/auth';

export async function getMachines(userId: string): Promise<Machine[]> {
    const user = await getCurrentUser(userId);
    if (!user) return [];

    if (user.role === 'SUPER_ADMIN' || user.role === 'SUPPORT_ADMIN') {
        return query<Machine>('SELECT * FROM machines ORDER BY created_at DESC');
    }

    // Client / Partner View
    return query<Machine>(
        `SELECT * FROM machines 
     WHERE owner_org_id = $1 
     OR assigned_partner_id = $1
     ORDER BY created_at DESC`,
        [user.org_id]
    );
}
