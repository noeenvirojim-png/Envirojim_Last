-- ============================================================================
-- SUPABASE AUTH USER CREATION SCRIPT
-- ============================================================================
-- Use this script to create users in Supabase Auth with specific UUIDs
-- that match the seed data in the public.users table
-- 
-- Run this in Supabase SQL Editor AFTER running schema.sql and seed.sql
-- ============================================================================

-- IMPORTANT: Replace 'YOUR_PASSWORD_HERE' with actual passwords for each user

-- 1. Super Admin (EnviroJim)
INSERT INTO auth.users (
    id, 
    instance_id,
    email, 
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    aud,
    role
) VALUES (
    '11111111-1111-1111-1111-111111111111',
    '00000000-0000-0000-0000-000000000000',
    'noe@envirojim.com',
    crypt('YOUR_PASSWORD_HERE', gen_salt('bf')),
    NOW(),
    NOW(),
    NOW(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Noe Admin"}'::jsonb,
    'authenticated',
    'authenticated'
);

-- 2. Support Admin (EnviroJim)
INSERT INTO auth.users (
    id, 
    instance_id,
    email, 
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    aud,
    role
) VALUES (
    '22222222-2222-2222-2222-222222222222',
    '00000000-0000-0000-0000-000000000000',
    'parts@envirojim.com',
    crypt('YOUR_PASSWORD_HERE', gen_salt('bf')),
    NOW(),
    NOW(),
    NOW(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Parts Support"}'::jsonb,
    'authenticated',
    'authenticated'
);

-- 3. Client Org Admin (Acme Mining)
INSERT INTO auth.users (
    id, 
    instance_id,
    email, 
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    aud,
    role
) VALUES (
    '33333333-3333-3333-3333-333333333333',
    '00000000-0000-0000-0000-000000000000',
    'manager@acmemining.com',
    crypt('YOUR_PASSWORD_HERE', gen_salt('bf')),
    NOW(),
    NOW(),
    NOW(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Mike Manager"}'::jsonb,
    'authenticated',
    'authenticated'
);

-- 4. Client Operator (Acme Mining)
INSERT INTO auth.users (
    id, 
    instance_id,
    email, 
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    aud,
    role
) VALUES (
    '44444444-4444-4444-4444-444444444444',
    '00000000-0000-0000-0000-000000000000',
    'operator@acmemining.com',
    crypt('YOUR_PASSWORD_HERE', gen_salt('bf')),
    NOW(),
    NOW(),
    NOW(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Tom Operator"}'::jsonb,
    'authenticated',
    'authenticated'
);

-- 5. Service Provider Admin (Northern Service Partners)
INSERT INTO auth.users (
    id, 
    instance_id,
    email, 
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    aud,
    role
) VALUES (
    '55555555-5555-5555-5555-555555555555',
    '00000000-0000-0000-0000-000000000000',
    'admin@northernsp.com',
    crypt('YOUR_PASSWORD_HERE', gen_salt('bf')),
    NOW(),
    NOW(),
    NOW(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Nancy Admin"}'::jsonb,
    'authenticated',
    'authenticated'
);

-- 6. Service Provider Technician (Northern Service Partners)
INSERT INTO auth.users (
    id, 
    instance_id,
    email, 
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    aud,
    role
) VALUES (
    '66666666-6666-6666-6666-666666666666',
    '00000000-0000-0000-0000-000000000000',
    'tech@northernsp.com',
    crypt('YOUR_PASSWORD_HERE', gen_salt('bf')),
    NOW(),
    NOW(),
    NOW(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Terry Technician"}'::jsonb,
    'authenticated',
    'authenticated'
);

-- ============================================================================
-- VERIFICATION
-- ============================================================================
-- Run this to verify all users were created successfully

SELECT 
    id,
    email,
    email_confirmed_at IS NOT NULL as email_confirmed,
    created_at
FROM auth.users
WHERE id IN (
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    '33333333-3333-3333-3333-333333333333',
    '44444444-4444-4444-4444-444444444444',
    '55555555-5555-5555-5555-555555555555',
    '66666666-6666-6666-6666-666666666666'
)
ORDER BY email;

-- Expected: 6 rows with all emails confirmed

-- ============================================================================
-- VERIFY SYNC WITH PUBLIC.USERS TABLE
-- ============================================================================
-- This query checks that all auth users have corresponding records in public.users

SELECT 
    au.email as auth_email,
    pu.email as public_email,
    pu.role,
    pu.full_name,
    o.name as organization
FROM auth.users au
JOIN public.users pu ON au.id = pu.id
JOIN public.organizations o ON pu.org_id = o.id
WHERE au.id IN (
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    '33333333-3333-3333-3333-333333333333',
    '44444444-4444-4444-4444-444444444444',
    '55555555-5555-5555-5555-555555555555',
    '66666666-6666-6666-6666-666666666666'
)
ORDER BY au.email;

-- Expected: 6 rows showing all users with their roles and organizations

-- ============================================================================
-- NOTES
-- ============================================================================
-- 
-- 1. The crypt() function uses bcrypt to hash passwords
-- 2. All users are created with email_confirmed_at set to NOW()
--    This means they can login immediately without email verification
-- 3. The instance_id should match your Supabase project's instance_id
--    Using all zeros is typically fine for development
-- 4. The raw_app_meta_data and raw_user_meta_data are optional but recommended
-- 5. All users are given the 'authenticated' role which is standard for Supabase
-- 
-- SECURITY WARNING:
-- - Do NOT commit this file with real passwords to version control
-- - Use strong passwords for production environments
-- - Consider using Supabase's built-in user invitation flow for production
-- 
-- ============================================================================
