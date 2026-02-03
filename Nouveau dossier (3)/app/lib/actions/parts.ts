'use server'

import { query } from '@/db';
import { PartRequest, PartRequestItem, RequestStatus } from '@/types/schema';
import { getCurrentUserId, getCurrentUserFromSession } from '@/lib/auth-bridge';
import { revalidatePath } from 'next/cache';

/**
 * Get all part requests for the current user's organization
 */
export async function getPartRequests(): Promise<PartRequest[]> {
    const user = await getCurrentUserFromSession();
    if (!user) return [];

    let sql: string;
    let params: any[];

    if (user.role === 'SUPER_ADMIN' || user.role === 'SUPPORT_ADMIN') {
        // Super admins see all requests
        sql = `
            SELECT pr.*, 
                   json_agg(pri.*) as items
            FROM part_requests pr
            LEFT JOIN part_request_items pri ON pr.id = pri.part_request_id
            GROUP BY pr.id
            ORDER BY pr.created_at DESC
        `;
        params = [];
    } else {
        // Regular users see only their org's requests
        sql = `
            SELECT pr.*, 
                   json_agg(pri.*) as items
            FROM part_requests pr
            LEFT JOIN part_request_items pri ON pr.id = pri.part_request_id
            WHERE pr.machine_id IN (
                SELECT id FROM machines 
                WHERE owner_org_id = $1 OR assigned_partner_id = $1
            )
            GROUP BY pr.id
            ORDER BY pr.created_at DESC
        `;
        params = [user.org_id];
    }

    const results = await query<PartRequest>(sql, params);
    return results;
}

/**
 * Create a new part request
 */
export async function createPartRequest(data: {
    machineId: string;
    urgencyLevel: 'NORMAL' | 'HIGH' | 'EMERGENCY';
    items: Array<{
        partName: string;
        partNumber?: string;
        quantity: number;
        baseCostCad?: number;
        marginPercent?: number;
    }>;
}): Promise<{ success: boolean; error?: string; requestId?: string }> {
    const userId = await getCurrentUserId();
    if (!userId) {
        return { success: false, error: 'Not authenticated' };
    }

    try {
        // Use transaction to ensure atomicity
        const { transaction } = await import('@/db');

        const requestId = await transaction(async (tx) => {
            // Create the part request
            const requestResult = await tx(
                `INSERT INTO part_requests (machine_id, requester_user_id, status, urgency_level)
                 VALUES ($1, $2, 'DRAFT', $3)
                 RETURNING id`,
                [data.machineId, userId, data.urgencyLevel]
            );

            const reqId = requestResult[0].id;

            // Create the items
            for (const item of data.items) {
                const marginPercent = item.marginPercent || 35.0;
                const finalPrice = item.baseCostCad
                    ? item.baseCostCad * (1 + marginPercent / 100)
                    : null;

                await tx(
                    `INSERT INTO part_request_items 
                     (part_request_id, part_name, part_number, quantity, base_cost_cad, margin_percent, final_price_cad)
                     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                    [
                        reqId,
                        item.partName,
                        item.partNumber || null,
                        item.quantity,
                        item.baseCostCad || null,
                        marginPercent,
                        finalPrice
                    ]
                );
            }

            return reqId;
        });

        revalidatePath('/dashboard/quotes');
        return { success: true, requestId };
    } catch (error) {
        console.error('Error creating part request:', error);
        return { success: false, error: 'Failed to create part request' };
    }
}

/**
 * Update part request status (workflow progression)
 */
export async function updatePartRequestStatus(
    requestId: string,
    newStatus: RequestStatus
): Promise<{ success: boolean; error?: string }> {
    const user = await getCurrentUserFromSession();
    if (!user) {
        return { success: false, error: 'Not authenticated' };
    }

    // 1. Validate status is a valid enum value
    const validStatuses: RequestStatus[] = [
        'DRAFT', 'PENDING_INTERNAL_APPROVAL', 'SENT_TO_ENVIROJIM', 'QUOTE_GENERATED',
        'WAITING_PO', 'ORDER_CONFIRMED', 'RECEIVED_AT_HQ', 'SHIPPED_TO_CLIENT',
        'RECEIVED_BY_CLIENT', 'READY_TO_INVOICE'
    ];

    if (!validStatuses.includes(newStatus)) {
        return { success: false, error: 'Invalid status' };
    }

    // 2. RBAC Check
    const { canApproveWorkflow } = await import('@/lib/auth');
    if (!canApproveWorkflow(user, newStatus)) {
        return { success: false, error: 'Unauthorized to approve this step' };
    }

    try {
        await query(
            'UPDATE part_requests SET status = $1, updated_at = NOW() WHERE id = $2',
            [newStatus, requestId]
        );

        revalidatePath('/dashboard/quotes');
        return { success: true };
    } catch (error) {
        console.error('Error updating part request status:', error);
        return { success: false, error: 'Failed to update status' };
    }
}

/**
 * Add PO number to request
 */
export async function addPONumber(
    requestId: string,
    poNumber: string
): Promise<{ success: boolean; error?: string }> {
    // Basic validation
    if (!poNumber || poNumber.trim().length === 0) {
        return { success: false, error: 'PO Number is required' };
    }

    try {
        await query(
            'UPDATE part_requests SET client_po_number = $1, updated_at = NOW() WHERE id = $2',
            [poNumber.trim(), requestId]
        );

        revalidatePath('/dashboard/quotes');
        return { success: true };
    } catch (error) {
        console.error('Error adding PO number:', error);
        return { success: false, error: 'Failed to add PO number' };
    }
}

