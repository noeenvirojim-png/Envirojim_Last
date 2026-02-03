# EnviroJim Platform v2.0 - Cloud Setup

Production-grade industrial platform for machine diagnostics, parts workflows, and service provider management.

## 🚀 Quick Start (Cloud-Only Setup)

**Everything runs on Supabase + Vercel - no local database needed!**

### Prerequisites
- Supabase account (free tier works)
- Vercel account (free tier works)
- GitHub account

---

## Setup Steps

### 1️⃣ Supabase Setup (5 minutes)

1. **Create Project** at [supabase.com](https://supabase.com)
   - Name: `envirojim-platform`
   - Save your database password

2. **Run Database Scripts**
   - Go to **SQL Editor** in Supabase dashboard
   - Copy & paste contents of `db/schema.sql` → Run
   - Copy & paste contents of `db/seed.sql` → Run

3. **Create Test Users**
   - Go to **Authentication** → **Users** → **Add user**
   - Create 6 users with these exact UUIDs:

   | Email | User UID | Role |
   |-------|----------|------|
   | `noe@envirojim.com` | `11111111-1111-1111-1111-111111111111` | Super Admin |
   | `parts@envirojim.com` | `22222222-2222-2222-2222-222222222222` | Support Admin |
   | `manager@acmemining.com` | `33333333-3333-3333-3333-333333333333` | Client Admin |
   | `operator@acmemining.com` | `44444444-4444-4444-4444-444444444444` | Client Operator |
   | `admin@northernsp.com` | `55555555-5555-5555-5555-555555555555` | Service Provider |
   | `tech@northernsp.com` | `66666666-6666-6666-6666-666666666666` | Technician |

4. **Get Credentials**
   - **Project Settings** → **API**: Copy Project URL and anon key
   - **Project Settings** → **Database**: Copy Connection pooling URI

---

### 2️⃣ Local Development (Optional)

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   
   Create `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
   POSTGRES_URL=postgresql://postgres.xxxxx:password@...
   ```

3. **Run Locally**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

---

### 3️⃣ Deploy to Vercel (Production)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial deployment"
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Deploy

3. **Add Environment Variables**
   - In Vercel: **Settings** → **Environment Variables**
   - Add all variables from `.env.local`
   - Redeploy

4. **Test Production**
   - Visit your Vercel URL
   - Login with any test user
   - Verify data loads correctly

---

## 📖 Detailed Setup Guide

For complete step-by-step instructions, see:
- **[SETUP.md](./SETUP.md)** - Quick start guide (5 steps)
- **[Database Verification Report](./brain/148b799a-0d50-4fc3-9f19-ce26bed4129f/walkthrough.md)** - Complete verification results

---

## 🏗️ Architecture

```
User Browser
    ↓
Vercel (Next.js App)
    ↓
Supabase (Auth + PostgreSQL)
```

**100% Cloud-Based - No Local Infrastructure**

---

## 🔑 Key Features

- **Secure Auth (RBAC)**: Role-based access control
- **Machine Manager**: Track industrial equipment
- **Voice Diagnosis**: Interactive decision tree
- **Parts Workflow**: 10-stage "Green Dot" tracking
- **Interventions**: Service provider work orders

---

## 🧪 Test User Journeys

### Super Admin (`noe@envirojim.com`)
- View all organizations' data
- Full system access

### Client Admin (`manager@acmemining.com`)
- View Acme Mining Corp machines (5 machines)
- Create part requests
- Approve orders

### Technician (`tech@northernsp.com`)
- View assigned machines
- Create interventions
- Track work orders

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL (Supabase)
- **Auth**: Supabase Auth
- **Styling**: TailwindCSS
- **Hosting**: Vercel

---

## 📞 Support

For setup issues, check:
1. Supabase project is active (not paused)
2. Environment variables are correct
3. Database scripts ran successfully
4. User UIDs match exactly

---

## 📄 License

Proprietary - EnviroJim Platform v2.0
