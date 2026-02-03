import { getMachines } from '@/lib/data/machines';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getCurrentUserId } from '@/lib/auth-bridge';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import ListSkeleton from '@/components/dashboard/ListSkeleton';

export default async function MachinesPage() {
    const userId = await getCurrentUserId();

    if (!userId) {
        redirect('/login');
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Machines
                </h1>
                <Link href="/dashboard/machines/create">
                    <Button variant="premium">
                        + Add Machine
                    </Button>
                </Link>
            </div>

            <Suspense fallback={<ListSkeleton />}>
                <MachineList userId={userId} />
            </Suspense>
        </div>
    );
}

async function MachineList({ userId }: { userId: string }) {
    const machines = await getMachines(userId);

    return (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {machines.map((machine) => (
                <div
                    key={machine.id}
                    className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="font-semibold text-lg text-slate-900 dark:text-slate-100">
                                {machine.make} {machine.model}
                            </h3>
                            <p className="text-sm text-slate-500 font-mono">
                                SN: {machine.serial_number}
                            </p>
                        </div>
                        <div className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                            {machine.current_hours}h
                        </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                        <span className="text-xs text-slate-500">
                            {machine.city}, {machine.country}
                        </span>
                        <span className="text-xs text-brand-primary">View Details &rarr;</span>
                    </div>
                </div>
            ))}

            {machines.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-500">
                    No machines found. Add one to get started.
                </div>
            )}
        </div>
    );
}

