export type OrgType = 'ENVIROJIM' | 'SERVICE_PROVIDER' | 'CLIENT';
export type UserRole = 'SUPER_ADMIN' | 'SUPPORT_ADMIN' | 'ORG_ADMIN' | 'TECHNICIAN' | 'OPERATOR';
export type RequestStatus =
    | 'DRAFT'
    | 'PENDING_INTERNAL_APPROVAL'
    | 'SENT_TO_ENVIROJIM'
    | 'QUOTE_GENERATED'
    | 'WAITING_PO'
    | 'ORDER_CONFIRMED'
    | 'RECEIVED_AT_HQ'
    | 'SHIPPED_TO_CLIENT'
    | 'RECEIVED_BY_CLIENT'
    | 'READY_TO_INVOICE';

export interface Organization {
    id: string;
    name: string;
    type: OrgType;
    qb_customer_id?: string;
    settings: {
        require_po: boolean;
        allow_direct_order: boolean;
    };
    created_at: Date;
}

export interface User {
    id: string;
    org_id: string;
    role: UserRole;
    email: string;
    full_name: string;
    phone?: string;
    is_active: boolean;
    created_at: Date;
}

export interface Machine {
    id: string;
    owner_org_id: string;
    assigned_partner_id?: string;

    // Identification
    serial_number: string;
    make: string;
    model: string;
    year?: number;

    // Location
    country: string;
    state_province: string;
    city: string;
    site_name?: string;

    // Specs
    engine_make?: string;
    engine_serial?: string;
    shaft_config?: string;

    // Operational
    current_hours: number;
    hours_updated_at?: Date;
    notes?: string;
    teams_folder_url?: string;

    created_at: Date;
}

export interface DiagnosticNode {
    id: string;
    machine_model?: string; // Null = Generic
    question_text: string;
    voice_prompt?: string;

    parent_node_id?: string;
    options: Array<{
        label: string;
        next_node_id: string;
    }>;

    is_leaf: boolean;
    outcome_type?: 'SOLUTION' | 'ORDER_PART' | 'CALL_SUPPORT';
}

export interface PartRequest {
    id: string;
    machine_id: string;
    requester_user_id: string;
    status: RequestStatus;
    urgency_level: 'NORMAL' | 'HIGH' | 'EMERGENCY';

    // External
    qb_quote_id?: string;
    client_po_number?: string;
    tracking_number?: string;

    items: PartRequestItem[];

    created_at: Date;
    updated_at: Date;
}

export interface PartRequestItem {
    id: string;
    part_name: string;
    part_number?: string;
    quantity: number;

    // Pricing
    base_cost_cad?: number;
    margin_percent: number; // Default 35.0
    final_price_cad?: number;

    notes?: string;
}
