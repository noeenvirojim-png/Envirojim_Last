import { createClient } from '@/lib/supabase/server';
import { randomUUID } from 'crypto';
import * as path from 'path';

/**
 * Storage Service Abstraction
 * Production implementation using Supabase Storage.
 * This works on Vercel where local disk is read-only.
 */

export async function uploadFile(file: File): Promise<string> {
    const supabase = createClient();

    // 1. Generate unique path
    const ext = path.extname(file.name);
    const uniqueName = `${randomUUID()}${ext}`;
    const destination = `machine-docs/${uniqueName}`;

    // 2. Upload to 'documents' bucket
    const { data, error } = await supabase.storage
        .from('documents')
        .upload(destination, file, {
            cacheControl: '3600',
            upsert: false
        });

    if (error) {
        console.error('Supabase Storage Upload Error:', error);
        throw new Error(`Failed to upload file: ${error.message}`);
    }

    // 3. Get Public URL
    const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(destination);

    return publicUrl;
}

export async function deleteFile(fileUrl: string): Promise<void> {
    const supabase = createClient();

    // Extract path from URL
    // Public URL format: https://[ref].supabase.co/storage/v1/object/public/documents/machine-docs/[uuid].pdf
    const parts = fileUrl.split('/documents/');
    if (parts.length < 2) return;

    const filePath = parts[1];

    const { error } = await supabase.storage
        .from('documents')
        .remove([filePath]);

    if (error) {
        console.error('Supabase Storage Delete Error:', error);
    }
}

