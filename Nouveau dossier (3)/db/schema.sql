-- ============================================================================
-- ENVIROJIM PLATFORM - FINAL PRODUCTION SCHEMA (v2.0)
-- PostgreSQL 14+ | Supabase Optimized
-- ============================================================================

-- 1. CLEANUP & EXTENSIONS
-- ============================================================================
-- Note: We use DROP CASCADE once here to ensure a completely clean start 
-- for this final version, removing any legacy "shortcut" objects.
DROP TABLE IF EXISTS diagnostic_options CASCADE;
DROP TABLE IF EXISTS diagnostic_nodes CASCADE;
DROP TABLE IF EXISTS intervention_parts CASCADE;
DROP TABLE IF EXISTS interventions CASCADE;
DROP TABLE IF EXISTS part_request_items CASCADE;
DROP TABLE IF EXISTS part_requests CASCADE;
DROP TABLE IF EXISTS parts_catalog CASCADE;
DROP TABLE IF EXISTS machines CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS organizations CASCADE;
DROP TABLE IF EXISTS diagnostic_sessions CASCADE;
DROP TABLE IF EXISTS documents CASCADE;

DROP TYPE IF EXISTS org_type CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS request_status CASCADE;
DROP TYPE IF EXISTS urgency_level CASCADE;
DROP TYPE IF EXISTS outcome_type CASCADE;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS
-- ============================================================================
CREATE TYPE org_type AS ENUM ('ENVIROJIM', 'SERVICE_PROVIDER', 'CLIENT');
CREATE TYPE user_role AS ENUM ('SUPER_ADMIN', 'SUPPORT_ADMIN', 'ORG_ADMIN', 'TECHNICIAN', 'OPERATOR');
CREATE TYPE request_status AS ENUM (
    'DRAFT', 'PENDING_APPROVAL', 'SENT', 'QUOTE_READY', 
    'WAITING_PO', 'CONFIRMED', 'RECEIVED_HQ', 
    'SHIPPED', 'DELIVERED', 'INVOICED'
);
CREATE TYPE urgency_level AS ENUM ('NORMAL', 'HIGH', 'EMERGENCY');
CREATE TYPE outcome_type AS ENUM ('SOLUTION', 'ORDER_PART', 'CALL_SUPPORT');

-- 3. TABLES
-- ============================================================================

CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    type org_type NOT NULL,
    qb_customer_id VARCHAR(100),
    settings JSONB DEFAULT '{"require_po": true}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE users (
    id UUID PRIMARY KEY, -- Matches Supabase auth.users.id
    org_id UUID NOT NULL REFERENCES organizations(id),
    role user_role NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE machines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    assigned_partner_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
    serial_number VARCHAR(100) NOT NULL,
    make VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    year INTEGER CHECK (year >= 1900 AND year <= 2100),
    country VARCHAR(100) NOT NULL,
    state_province VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    site_name VARCHAR(255),
    current_hours INTEGER DEFAULT 0 CHECK (current_hours >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    -- FIX: Unique per organization to handle overlapping serial numbers
    UNIQUE (owner_org_id, serial_number)
);

CREATE TABLE parts_catalog (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    part_number VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    base_cost_cad DECIMAL(12, 2) NOT NULL DEFAULT 0 CHECK (base_cost_cad >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE part_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    machine_id UUID NOT NULL REFERENCES machines(id) ON DELETE CASCADE,
    requester_user_id UUID NOT NULL REFERENCES users(id),
    status request_status DEFAULT 'DRAFT',
    urgency_level urgency_level DEFAULT 'NORMAL',
    client_po_number VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE part_request_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    part_request_id UUID NOT NULL REFERENCES part_requests(id) ON DELETE CASCADE,
    part_id UUID NOT NULL REFERENCES parts_catalog(id),
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    applied_cost_cad DECIMAL(12, 2) NOT NULL CHECK (applied_cost_cad >= 0),
    margin_percent DECIMAL(5, 2) DEFAULT 35.0,
    -- FIX: Automated calculation via Generated Column (100% reliable)
    final_price_cad DECIMAL(12, 2) GENERATED ALWAYS AS (applied_cost_cad * (1 + margin_percent / 100)) STORED,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE interventions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    machine_id UUID NOT NULL REFERENCES machines(id) ON DELETE CASCADE,
    technician_user_id UUID NOT NULL REFERENCES users(id),
    work_description TEXT,
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE intervention_parts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    intervention_id UUID NOT NULL REFERENCES interventions(id) ON DELETE CASCADE,
    part_id UUID NOT NULL REFERENCES parts_catalog(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE TABLE diagnostic_nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    machine_model VARCHAR(100),
    question_text TEXT NOT NULL,
    voice_prompt TEXT,
    is_leaf BOOLEAN DEFAULT false,
    outcome_type outcome_type,
    outcome_text TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE diagnostic_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_node_id UUID NOT NULL REFERENCES diagnostic_nodes(id) ON DELETE CASCADE,
    label VARCHAR(255) NOT NULL,
    target_node_id UUID NOT NULL REFERENCES diagnostic_nodes(id) ON DELETE CASCADE
);

CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    machine_id UUID NOT NULL REFERENCES machines(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. SECURITY FUNCTIONS (RLS Helpers)
-- ============================================================================

-- Helper: Get current user's org_id without RLS recursion
CREATE OR REPLACE FUNCTION public.get_auth_org_id()
RETURNS UUID 
LANGUAGE sql 
STABLE SECURITY DEFINER 
SET search_path = public
AS $$
  SELECT org_id FROM public.users WHERE id = auth.uid();
$$;

-- Helper: Check if user has administrative role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN 
LANGUAGE sql 
STABLE SECURITY DEFINER 
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() 
    AND role IN ('SUPER_ADMIN', 'SUPPORT_ADMIN', 'ORG_ADMIN')
  );
$$;

-- 5. ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE machines ENABLE ROW LEVEL SECURITY;
ALTER TABLE part_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE part_request_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE interventions ENABLE ROW LEVEL SECURITY;
ALTER TABLE intervention_parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostic_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostic_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- ORGANIZATIONS
CREATE POLICY "org_read_policy" ON organizations FOR SELECT 
USING (id = get_auth_org_id() OR is_admin());

-- USERS
CREATE POLICY "user_read_policy" ON users FOR SELECT 
USING (org_id = get_auth_org_id() OR is_admin());

-- MACHINES
CREATE POLICY "machine_read_policy" ON machines FOR SELECT 
USING (owner_org_id = get_auth_org_id() OR assigned_partner_id = get_auth_org_id() OR is_admin());

CREATE POLICY "machine_admin_policy" ON machines FOR ALL 
USING (is_admin());

-- PARTS CATALOG (Readable by all auth users)
CREATE POLICY "parts_read_policy" ON parts_catalog FOR SELECT 
USING (auth.role() = 'authenticated');

-- PART REQUESTS
CREATE POLICY "request_read_policy" ON part_requests FOR SELECT 
USING (
    get_auth_org_id() = (SELECT owner_org_id FROM machines WHERE id = part_requests.machine_id) OR
    get_auth_org_id() = (SELECT assigned_partner_id FROM machines WHERE id = part_requests.machine_id) OR
    is_admin()
);

CREATE POLICY "request_write_policy" ON part_requests FOR INSERT 
WITH CHECK (requester_user_id = auth.uid());

-- PART REQUEST ITEMS
CREATE POLICY "items_read_policy" ON part_request_items FOR SELECT 
USING (
    EXISTS (SELECT 1 FROM part_requests WHERE id = part_request_items.part_request_id)
);

-- DOCUMENTS
CREATE POLICY "doc_read_policy" ON documents FOR SELECT 
USING (
    get_auth_org_id() = (SELECT owner_org_id FROM machines WHERE id = documents.machine_id) OR
    is_admin()
);

-- 6. AUTOMATED UPDATE_AT TRIGGER (FOR ALL TABLES)
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- FIX: Correct metadata query joining tables and columns
DO $$ 
DECLARE 
    t TEXT;
BEGIN
    FOR t IN 
        SELECT distinct(c.table_name) 
        FROM information_schema.columns c
        JOIN information_schema.tables t ON c.table_name = t.table_name
        WHERE c.table_schema = 'public' 
          AND t.table_type = 'BASE TABLE'
          AND c.column_name = 'updated_at'
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS tr_update_at ON %I', t);
        EXECUTE format('CREATE TRIGGER tr_update_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()', t);
    END LOOP;
END $$;
