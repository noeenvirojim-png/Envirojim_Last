import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, AlertTriangle, Wrench } from "lucide-react";
import { getCurrentUserId } from '@/lib/auth-bridge';
import { redirect } from 'next/navigation';
import { query } from '@/db';

export default async function DashboardPage() {
    const userId = await getCurrentUserId();

    if (!userId) {
        redirect('/login');
    }

    // Fetch real statistics
    const diagnosticSessions = await query<{ count: string }>(
        'SELECT COUNT(*) as count FROM diagnostic_sessions WHERE user_id = $1 AND created_at > NOW() - INTERVAL \'24 hours\'',
        [userId]
    );

    const activeMachines = await query<{ count: string }>(
        'SELECT COUNT(*) as count FROM machines WHERE owner_org_id IN (SELECT org_id FROM users WHERE id = $1)',
        [userId]
    );

    const pendingRequests = await query<{ count: string }>(
        'SELECT COUNT(*) as count FROM part_requests WHERE status IN (\'DRAFT\', \'PENDING_INTERNAL_APPROVAL\') AND requester_user_id = $1',
        [userId]
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">
                    Overview of system status and recent activities.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Active Machines
                        </CardTitle>
                        <Wrench className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeMachines[0]?.count || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            In your organization
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Recent Diagnostics
                        </CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{diagnosticSessions[0]?.count || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            Last 24 hours
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Pending Requests
                        </CardTitle>
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pendingRequests[0]?.count || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            Awaiting action
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
