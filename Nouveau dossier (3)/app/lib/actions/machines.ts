'use server'

import { z } from 'zod';
import { CreateMachineSchema } from '@/lib/validators';
import { getCurrentUser, canAccessMachine } from '@/lib/auth';
import { uploadFile } from '@/lib/storage';
import { query } from '@/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export type ActionState = {
    message?: string;
    errors?: Record<string, string[]>;
    success?: boolean;
};

/**
 * Create a new Machine
 * - Strictly Validated
 * - RBAC Checked (User must be allowed to create in their org)
 */
export async function createMachine(
    userId: string,
    prevState: ActionState,
    formData: FormData
): Promise<ActionState> {

    // 1. Auth Check
    const user = await getCurrentUser(userId);
    if (!user || user.role === 'OPERATOR') {
        return { success: false, message: 'Unauthorized: Operators cannot create machines.' };
    }

    // 2. Data Validation
    const rawData = {
        serial_number: formData.get('serial_number'),
        make: formData.get('make'),
        model: formData.get('model'),
        year: Number(formData.get('year')),
        country: formData.get('country'),
        state_province: formData.get('state_province'),
        city: formData.get('city'),
        engine_make: formData.get('engine_make'),
        engine_serial: formData.get('engine_serial'),
        current_hours: Number(formData.get('current_hours')),
    };

    const validated = CreateMachineSchema.safeParse(rawData);

    if (!validated.success) {
        return {
            success: false,
            message: 'Validation Failed',
            errors: validated.error.flatten().fieldErrors
        };
    }

    const data = validated.data;

    // 3. DB Insertion
    try {
        const result = await query(
            `INSERT INTO machines (
        owner_org_id, serial_number, make, model, year,
        country, state_province, city,
        engine_make, engine_serial, current_hours
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id`,
            [
                user.org_id, data.serial_number, data.make, data.model, data.year || 0,
                data.country, data.state_province, data.city,
                data.engine_make, data.engine_serial, data.current_hours
            ]
        );

        revalidatePath('/dashboard/machines');
        return { success: true, message: 'Machine Created Successfully' };

    } catch (e) {
        console.error('Create Machine Error:', e);
        return { success: false, message: 'Database Error: Failed to create machine.' };
    }
}

/**
 * Upload a Manual for a Machine
 * - Handles PDF upload
 * - Updates 'documents' table
 */
export async function uploadMachineManual(
    userId: string,
    machineId: string,
    formData: FormData
) {
    const user = await getCurrentUser(userId);
    if (!user) throw new Error('Unauthorized');

    // Access Check
    const hasAccess = await canAccessMachine(user, machineId);
    if (!hasAccess) return { success: false, message: 'Access Denied to this machine' };

    const file = formData.get('file') as File;
    const title = formData.get('title') as string;

    if (!file || file.size === 0) return { success: false, message: 'No file provided' };
    if (file.type !== 'application/pdf') return { success: false, message: 'Only PDFs allowed' };

    try {
        // 1. Upload to Storage
        const fileUrl = await uploadFile(file);

        // 2. Save metadata to DB with all required fields
        await query(
            `INSERT INTO documents (machine_id, title, file_url, file_type, file_size_bytes, uploaded_by) 
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [machineId, title, fileUrl, file.type, file.size, userId]
        );

        revalidatePath(`/dashboard/machines/${machineId}`);
        return { success: true };

    } catch (error) {
        console.error(error);
        return { success: false, message: 'Upload failed' };
    }
}
