'use client'

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DICTIONARY, Locale } from '@/lib/i18n/dict';

// Mock Data
const MOCK_TICKETS = [
    { id: '1', subject: 'Hydraulic Leak', machine: 'CAT 320D', status: 'open', date: '2024-02-01' },
    { id: '2', subject: 'Sensor failure', machine: 'Volvo Penta', status: 'closed', date: '2024-01-20' },
];

export default function TicketsPage() {
    const [lang, setLang] = useState<Locale>('fr'); // Default to French as requested
    const t = DICTIONARY[lang];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold">{t.nav_tickets}</h1>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setLang('en')}>EN</Button>
                    <Button variant="outline" onClick={() => setLang('fr')}>FR</Button>
                    <Button variant="premium">+ {t.btn_create}</Button>
                </div>
            </div>

            <div className="glass-card rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-800">
                        <tr>
                            <th className="p-4">{t.label_description}</th>
                            <th className="p-4">{t.label_machine}</th>
                            <th className="p-4">Date</th>
                            <th className="p-4">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {MOCK_TICKETS.map(ticket => (
                            <tr key={ticket.id} className="hover:bg-slate-50/50">
                                <td className="p-4 font-medium">{ticket.subject}</td>
                                <td className="p-4 text-slate-500">{ticket.machine}</td>
                                <td className="p-4 text-slate-500">{ticket.date}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${ticket.status === 'open' ? 'bg-brand-primary/10 text-brand-primary' : 'bg-slate-100 text-slate-500'
                                        }`}>
                                        {ticket.status === 'open' ? t.status_open : t.status_closed}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
