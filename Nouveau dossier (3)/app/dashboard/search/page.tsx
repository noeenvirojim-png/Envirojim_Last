'use client'

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

export default function SearchPage() {
    const [results, setResults] = useState<any[]>([]);

    const handleSearch = () => {
        // Simulate AI Search restricted to selected machine
        setResults([
            { page: 42, text: "Alternator Belt Tensioning...", manual: "Service Manual V.2" },
            { page: 105, text: "Electrical Diagram - Alternator", manual: "Wiring Diagram" }
        ]);
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Recherche Manuels (IA)</h1>
            <p className="text-slate-500">
                Recherche certifiée uniquement dans les manuels officiels de la machine.
            </p>

            <div className="flex gap-2">
                <select className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm">
                    <option>Select Machine...</option>
                    <option>CAT 320D (SN: ABC-123)</option>
                </select>
                <Input placeholder="Rechercher une pièce (ex: alternateur)..." className="max-w-md" />
                <Button variant="premium" onClick={handleSearch}>Rechercher</Button>
            </div>

            <div className="space-y-4">
                {results.map((res, i) => (
                    <div key={i} className="glass-card p-4 rounded-lg">
                        <h4 className="font-bold text-brand-primary">{res.manual} - Page {res.page}</h4>
                        <p className="text-sm text-slate-700 mt-1">...{res.text}...</p>
                        <div className="mt-2 flex gap-2">
                            <Button variant="outline" size="sm">Voir PDF</Button>
                            <Button variant="default" size="sm">Commander cette pièce</Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
