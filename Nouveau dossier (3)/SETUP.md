# EnviroJim Platform - Quick Setup Guide

## 🚀 Quick Start (5 Steps)

### Step 1: Database Setup in Supabase

1. Open [Supabase SQL Editor](https://app.supabase.com) → Your Project → SQL Editor
2. Click **"New query"**
3. Copy & paste entire contents of `db/schema.sql`
4. Click **"Run"** ✅ Should see: "Success. No rows returned"
5. Click **"New query"** again
6. Copy & paste entire contents of `db/seed.sql`
7. Click **"Run"** ✅ Should see: "Success. No rows returned"

### Step 2: Verify Database

1. Click **"New query"** again
2. Copy & paste entire contents of `db/verify.sql`
3. Click **"Run"**
4. Scroll through results - all checks should show ✅ PASS
5. Final check should say: "✅ DATABASE VERIFICATION PASSED"

### Step 3: Environment Configuration

1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Get your Supabase credentials:
   - Go to [Supabase Dashboard](https://app.supabase.com) → Your Project
   - Click **Settings** → **API**
   - Copy **Project URL** and **anon public key**
   - Click **Settings** → **Database**
   - Copy **Connection string** (URI format)

3. Edit `.env.local` and fill in your values

### Step 4: Create Supabase Auth Users

**CRITICAL**: User IDs in Supabase Auth MUST match the seed data UUIDs.

Go to Supabase Dashboard → Authentication → Users → Add User (manually)

Create these 6 users with **EXACT UUIDs**:

| Email | UUID | Role | Password |
|-------|------|------|----------|
| noe@envirojim.com | `11111111-1111-1111-1111-111111111111` | SUPER_ADMIN | (your choice) |
| parts@envirojim.com | `22222222-2222-2222-2222-222222222222` | SUPPORT_ADMIN | (your choice) |
| manager@acmemining.com | `33333333-3333-3333-3333-333333333333` | ORG_ADMIN | (your choice) |
| operator@acmemining.com | `44444444-4444-4444-4444-444444444444` | OPERATOR | (your choice) |
| admin@northernsp.com | `55555555-5555-5555-5555-555555555555` | ORG_ADMIN | (your choice) |
| tech@northernsp.com | `66666666-6666-6666-6666-666666666666` | TECHNICIAN | (your choice) |

> **Note**: When creating users in Supabase, you may need to use SQL if the UI doesn't allow custom UUIDs:
> ```sql
> -- Run this in Supabase SQL Editor for each user
> INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
> VALUES (
>   '11111111-1111-1111-1111-111111111111',
>   'noe@envirojim.com',
>   crypt('your-password-here', gen_salt('bf')),
>   NOW(),
>   NOW(),
>   NOW()
> );
> ```

### Step 5: Run the Application

```bash
# Install dependencies (if not done)
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🧪 Testing

### Backend Test (Optional but Recommended)

```bash
npx tsx test-backend.ts
```

Expected output: ✅ All 10 tests pass

### Frontend Testing Checklist

- [ ] Login with `noe@envirojim.com` (SUPER_ADMIN)
- [ ] Dashboard shows real statistics
- [ ] Navigate to Machines page
- [ ] Create a new machine (test form validation)
- [ ] Navigate to Part Requests
- [ ] Create a draft part request
- [ ] Test diagnostic tree (if implemented)
- [ ] Logout and login with different role
- [ ] Verify role-based access control

---

## 📁 Project Structure

```
envirojim-platform/
├── app/                    # Next.js app directory
│   ├── dashboard/         # Protected dashboard pages
│   ├── login/            # Authentication
│   └── lib/actions/      # Server actions
├── components/           # React components
├── lib/                 # Utilities and helpers
│   ├── supabase/       # Supabase client setup
│   ├── auth-bridge.ts  # Auth integration
│   └── data/           # Data access layer
├── db/                  # Database files
│   ├── schema.sql      # Database schema (9 tables)
│   ├── seed.sql        # Sample data
│   └── verify.sql      # Verification queries
├── db.ts               # Database connection module
├── test-backend.ts     # Backend test script
└── .env.local          # Environment variables (YOU CREATE THIS)
```

---

## 🔧 Troubleshooting

### "Cannot find module '@/db'"
- ✅ Fixed - `db.ts` has been created

### "relation 'documents' does not exist"
- ✅ Fixed - `documents` table added to schema
- Re-run `db/schema.sql` in Supabase

### "invalid input syntax for type uuid"
- ✅ Fixed - UUIDs corrected in seed data
- Re-run `db/seed.sql` in Supabase

### "Database connection failed"
- Check `.env.local` has correct `POSTGRES_URL`
- Verify database password is correct
- Check Supabase project is running

### "User not found" after login
- Verify Supabase Auth user IDs match seed data UUIDs exactly
- Check user exists in both `auth.users` AND `public.users` tables

### Build errors about missing types
```bash
npm install --save-dev @types/node @types/pg
```

---

## 📊 Database Schema Overview

**9 Tables**:
1. `organizations` - Companies (EnviroJim, Clients, Service Providers)
2. `users` - User accounts linked to Supabase Auth
3. `machines` - Industrial equipment
4. `diagnostic_nodes` - Voice diagnosis decision tree
5. `diagnostic_sessions` - Diagnosis history
6. `part_requests` - Parts ordering workflow
7. `part_request_items` - Individual parts
8. `interventions` - Service work orders
9. `documents` - Machine manuals and files

**Seed Data**:
- 3 organizations
- 6 users (all roles)
- 5 machines
- 9 diagnostic tree nodes
- 3 part requests with 5 items
- 2 interventions
- 1 diagnostic session

---

## 🎯 Next Steps After Setup

1. **Enable RLS (Row Level Security)** in Supabase for production
2. **Configure email templates** in Supabase Auth
3. **Set up storage buckets** for file uploads
4. **Deploy to Vercel** or your hosting platform
5. **Configure custom domain**
6. **Set up monitoring and logging**

---

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

---

## ✅ Success Criteria

Your setup is complete when:
- ✅ All database verification checks pass
- ✅ Backend test script shows 10/10 tests passing
- ✅ You can login with any of the 6 test users
- ✅ Dashboard shows real data from database
- ✅ You can create a new machine
- ✅ Role-based access control works

---

**Need Help?** Check the detailed [Implementation Plan](./brain/148b799a-0d50-4fc3-9f19-ce26bed4129f/implementation_plan.md) for more information.
