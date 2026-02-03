import { User, UserRole, OrgType, RequestStatus } from '@/types/schema';
import { query } from '@/db';

/**
 * Server-Side Auth & RBAC Logic
 */

export async function getCurrentUser(userId: string): Promise<User | null> {
    const rows = await query<User>('SELECT * FROM users WHERE id = $1', [userId]);
    return rows[0] || null;
}

/**
 * Verify strict strict isolation rules
 */
export async function canAccessMachine(user: User, machineId: string): Promise<boolean> {
    // 1. Super Admin sees all
    if (user.role === 'SUPER_ADMIN' || user.role === 'SUPPORT_ADMIN') return true;

    // 2. Client/Partner Logic
    const rows = await query<{ owner_org_id: string, assigned_partner_id: string }>(
        'SELECT owner_org_id, assigned_partner_id FROM machines WHERE id = $1',
        [machineId]
    );

    if (!rows.length) return false;
    const machine = rows[0];

    // Rule: Users can access machines their Org OWNS...
    if (machine.owner_org_id === user.org_id) return true;

    // Rule: ...OR machines their Org was ASSIGNED TO (Service Provider case)
    if (machine.assigned_partner_id === user.org_id) return true;

    return false;
}

/**
 * "Green Dot" Workflow Permissions
 * Can this user click the button to move to next step?
 */
export function canApproveWorkflow(user: User, step: RequestStatus): boolean {
    // 1. Super Admin / Support Admin can approve anything
    if (user.role === 'SUPER_ADMIN' || user.role === 'SUPPORT_ADMIN') return true;

    // 2. Client Org Admin (ORG_ADMIN) roles
    if (user.role === 'ORG_ADMIN') {
        // Client admins only approve internal/PO steps
        return step === 'DRAFT' ||
            step === 'PENDING_INTERNAL_APPROVAL' ||
            step === 'WAITING_PO' ||
            step === 'RECEIVED_BY_CLIENT';
    }

    // 3. Technicians / Operators
    // Usually only allowed to create/view, not approve workflow steps
    return false;
}

