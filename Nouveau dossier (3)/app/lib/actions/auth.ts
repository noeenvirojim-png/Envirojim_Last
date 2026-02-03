'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

const LoginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters')
});

export async function login(formData: FormData) {
    try {
        // Validate input
        const validated = LoginSchema.safeParse({
            email: formData.get('email'),
            password: formData.get('password')
        });

        if (!validated.success) {
            return {
                error: 'Invalid credentials',
                fieldErrors: validated.error.flatten().fieldErrors
            };
        }

        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword(validated.data);

        if (error) {
            // Don't expose internal error messages
            return { error: 'Invalid email or password' };
        }

        revalidatePath('/dashboard', 'layout');
        redirect('/dashboard');
    } catch (error) {
        console.error('Login error:', error);
        return { error: 'An unexpected error occurred' };
    }
}

export async function signOut() {
    try {
        const supabase = createClient();
        await supabase.auth.signOut();
        revalidatePath('/', 'layout');
        redirect('/login');
    } catch (error) {
        console.error('Sign out error:', error);
        return { error: 'Failed to sign out' };
    }
}
