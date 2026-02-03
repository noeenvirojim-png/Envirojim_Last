import { LogOutButton } from '@/components/auth/logout-button';
import Link from 'next/link';
import React from 'react';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-900">
            <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:flex">
                <div className="flex h-16 items-center border-b px-6 font-bold text-xl tracking-tight text-slate-800 dark:text-slate-100">
                    EnviroJim
                </div>
                <nav className="flex-1 overflow-y-auto py-4">
                    <ul className="space-y-1 px-3">
                        <NavItem href="/dashboard" label="Dashboard" icon="Layout" />
                        <NavItem href="/dashboard/machines" label="Machines" icon="Server" />
                        <NavItem href="/dashboard/search" label="Recherche Manuels" icon="Search" />
                        <NavItem href="/dashboard/diagnosis" label="Diagnostics" icon="Mic" />
                        <NavItem href="/dashboard/quotes" label="Commandes (Parts)" icon="ShoppingCart" />
                        <NavItem href="/dashboard/interventions" label="Interventions" icon="Clipboard" />
                        <NavItem href="/dashboard/tickets" label="Tickets Support" icon="LifeBuoy" />
                    </ul>
                </nav>
                <div className="p-4 border-t">
                    <LogOutButton />
                </div>
                <div className="p-4 text-xs text-slate-500">
                    EnviroJim Platform v2.1
                </div>
            </aside>

            <main className="flex-1 overflow-y-auto">
                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}

function NavItem({ href, label, icon }: { href: string; label: string; icon: string }) {
    return (
        <li>
            <Link href={href} className="flex items-center rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
                <span className="font-medium">{label}</span>
            </Link>
        </li>
    );
}
