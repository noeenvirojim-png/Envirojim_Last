'use server'

import { query } from '@/db';
import { DiagnosticNode } from '@/types/schema';
import { getCurrentUserId } from '@/lib/auth-bridge';
import { revalidatePath } from 'next/cache';

/**
 * Get the root diagnostic node (entry point)
 */
export async function getRootNode(): Promise<DiagnosticNode | null> {
    const nodes = await query<DiagnosticNode>(
        `SELECT * FROM diagnostic_nodes 
         WHERE parent_node_id IS NULL 
         LIMIT 1`
    );

    return nodes[0] || null;
}

/**
 * Get a specific diagnostic node by ID
 */
export async function getNodeById(nodeId: string): Promise<DiagnosticNode | null> {
    const nodes = await query<DiagnosticNode>(
        'SELECT * FROM diagnostic_nodes WHERE id = $1',
        [nodeId]
    );

    return nodes[0] || null;
}

/**
 * Get diagnostic nodes for a specific machine model
 */
export async function getNodesForModel(machineModel: string): Promise<DiagnosticNode[]> {
    return query<DiagnosticNode>(
        `SELECT * FROM diagnostic_nodes 
         WHERE machine_model = $1 OR machine_model IS NULL
         ORDER BY created_at`,
        [machineModel]
    );
}

/**
 * Create a new diagnostic session
 */
export async function createDiagnosticSession(data: {
    machineId?: string;
}): Promise<{ success: boolean; sessionId?: string; error?: string }> {
    const userId = await getCurrentUserId();
    if (!userId) {
        return { success: false, error: 'Not authenticated' };
    }

    try {
        const rootNode = await getRootNode();
        if (!rootNode) {
            return { success: false, error: 'No diagnostic tree configured' };
        }

        const result = await query<{ id: string }>(
            `INSERT INTO diagnostic_sessions (user_id, machine_id, current_node_id, path)
             VALUES ($1, $2, $3, $4::jsonb)
             RETURNING id`,
            [userId, data.machineId || null, rootNode.id, [rootNode.id]]
        );

        return { success: true, sessionId: result[0].id };
    } catch (error) {
        console.error('Error creating diagnostic session:', error);
        return { success: false, error: 'Failed to create session' };
    }
}

/**
 * Update diagnostic session with next node
 */
export async function updateDiagnosticSession(
    sessionId: string,
    nextNodeId: string
): Promise<{ success: boolean; error?: string }> {
    // 1. Validate inputs are UUIDs
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(sessionId) || !uuidRegex.test(nextNodeId)) {
        return { success: false, error: 'Invalid ID format' };
    }

    try {
        // Get current path
        const sessions = await query<{ path: any }>(
            'SELECT path FROM diagnostic_sessions WHERE id = $1',
            [sessionId]
        );

        if (sessions.length === 0) {
            return { success: false, error: 'Session not found' };
        }

        const currentPath = sessions[0].path || [];
        const newPath = [...currentPath, nextNodeId];

        await query(
            `UPDATE diagnostic_sessions 
             SET current_node_id = $1, path = $2::jsonb, updated_at = NOW()
             WHERE id = $3`,
            [nextNodeId, newPath, sessionId]
        );

        return { success: true };
    } catch (error) {
        console.error('Error updating diagnostic session:', error);
        return { success: false, error: 'Failed to update session' };
    }
}


/**
 * Complete diagnostic session with outcome
 */
export async function completeDiagnosticSession(
    sessionId: string,
    outcome: string
): Promise<{ success: boolean; error?: string }> {
    try {
        await query(
            `UPDATE diagnostic_sessions 
             SET is_completed = true, outcome = $1, updated_at = NOW()
             WHERE id = $2`,
            [outcome, sessionId]
        );

        revalidatePath('/dashboard/diagnosis');
        return { success: true };
    } catch (error) {
        console.error('Error completing diagnostic session:', error);
        return { success: false, error: 'Failed to complete session' };
    }
}

/**
 * Get user's diagnostic history
 */
export async function getDiagnosticHistory(): Promise<any[]> {
    const userId = await getCurrentUserId();
    if (!userId) return [];

    return query(
        `SELECT ds.*, m.make, m.model, m.serial_number
         FROM diagnostic_sessions ds
         LEFT JOIN machines m ON ds.machine_id = m.id
         WHERE ds.user_id = $1
         ORDER BY ds.created_at DESC
         LIMIT 20`,
        [userId]
    );
}
