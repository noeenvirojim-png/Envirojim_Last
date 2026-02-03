import { RequestStatus, UserRole } from '@/types/schema';

type Transition = {
    from: RequestStatus;
    to: RequestStatus;
    allowed_roles: UserRole[];
    required_fields?: string[]; // Fields that must exist to transition
};

export const WORKFLOW_TRANSITIONS: Transition[] = [
    // 1. Creation
    {
        from: 'DRAFT',
        to: 'PENDING_INTERNAL_APPROVAL',
        allowed_roles: ['OPERATOR', 'TECHNICIAN'],
    },
    {
        from: 'DRAFT',
        to: 'SENT_TO_ENVIROJIM',
        allowed_roles: ['ORG_ADMIN', 'CLIENT', 'SERVICE_PROVIDER'], // Direct send if admin
    },

    // 2. Internal Approval (Client Boss)
    {
        from: 'PENDING_INTERNAL_APPROVAL',
        to: 'SENT_TO_ENVIROJIM',
        allowed_roles: ['ORG_ADMIN', 'CLIENT', 'SERVICE_PROVIDER'],
    },

    // 3. EnviroJim Processing
    {
        from: 'SENT_TO_ENVIROJIM',
        to: 'QUOTE_GENERATED',
        allowed_roles: ['SUPER_ADMIN', 'SUPPORT_ADMIN'],
    },

    // 4. Client Confirmation (PO or No PO)
    {
        from: 'QUOTE_GENERATED',
        to: 'WAITING_PO',
        allowed_roles: ['ORG_ADMIN', 'CLIENT'],
    },
    {
        from: 'QUOTE_GENERATED',
        to: 'ORDER_CONFIRMED',
        allowed_roles: ['ORG_ADMIN', 'CLIENT'], // If no PO required settings
    },
    {
        from: 'WAITING_PO',
        to: 'ORDER_CONFIRMED',
        allowed_roles: ['SUPER_ADMIN', 'SUPPORT_ADMIN'], // Admin confirms receipt of PO
        required_fields: ['client_po_number']
    },

    // 5. Logistics (Red/Green Dots)
    {
        from: 'ORDER_CONFIRMED',
        to: 'RECEIVED_AT_HQ',
        allowed_roles: ['SUPER_ADMIN', 'SUPPORT_ADMIN'],
    },
    {
        from: 'RECEIVED_AT_HQ',
        to: 'SHIPPED_TO_CLIENT',
        allowed_roles: ['SUPER_ADMIN', 'SUPPORT_ADMIN'],
        required_fields: ['tracking_number']
    },

    // 6. Finalizing
    {
        from: 'SHIPPED_TO_CLIENT',
        to: 'RECEIVED_BY_CLIENT',
        allowed_roles: ['ORG_ADMIN', 'CLIENT', 'SUPER_ADMIN'],
    },
    {
        from: 'RECEIVED_BY_CLIENT',
        to: 'READY_TO_INVOICE',
        allowed_roles: ['SUPER_ADMIN'], // Automated trigger or manual
    }
];

export function canTransition(
    currentStatus: RequestStatus,
    newStatus: RequestStatus,
    userRole: UserRole,
    data: Record<string, any> = {}
): { allowed: boolean; error?: string } {
    const transition = WORKFLOW_TRANSITIONS.find(
        t => t.from === currentStatus && t.to === newStatus
    );

    if (!transition) {
        return { allowed: false, error: `Invalid transition from ${currentStatus} to ${newStatus}` };
    }

    if (!transition.allowed_roles.includes(userRole)) {
        return { allowed: false, error: `Role ${userRole} not authorized for this step` };
    }

    if (transition.required_fields) {
        const missing = transition.required_fields.filter(f => !data[f]);
        if (missing.length > 0) {
            return { allowed: false, error: `Missing required fields: ${missing.join(', ')}` };
        }
    }

    return { allowed: true };
}
