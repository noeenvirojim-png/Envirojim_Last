import MachineForm from '@/components/machines/machine-form';
import Link from 'next/link';
import { getCurrentUserId } from '@/lib/auth-bridge';
import { redirect } from 'next/navigation';

export default async function CreateMachinePage() {
    const userId = await getCurrentUserId();

    if (!userId) {
        redirect('/login');
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Add New Machine</h1>
                <Link
                    href="/dashboard/machines"
                    className="text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                >
                    Cancel
                </Link>
            </div>

            <MachineForm userId={MOCK_USER_ID} />
        </div>
    );
}
