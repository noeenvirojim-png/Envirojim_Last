'use client'

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function InterventionsPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Bons de Travail (Interventions)</h1>

            {/* Creation Form for Techs */}
            <div className="glass-card max-w-2xl rounded-xl p-6 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Temps de transport (min)</Label>
                        <Input type="number" placeholder="e.g. 45" />
                    </div>
                    <div className="space-y-2">
                        <Label>Temps sur place (min)</Label>
                        <Input type="number" placeholder="e.g. 120" />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>Actions effectuées (Dictée / Texte)</Label>
                    <textarea
                        className="w-full rounded-md border border-slate-200 p-3 min-h-[100px] bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        placeholder="Décrivez les réparations..."
                    />
                    <Button variant="ghost" size="sm">🎤 Dictée IA</Button>
                </div>

                <div className="space-y-2">
                    <Label>Pièces Utilisées</Label>
                    <div className="rounded-md border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">
                        + Ajouter une pièce du stock
                    </div>
                </div>

                <Button variant="premium" className="w-full">
                    Générer Rapport & Facture
                </Button>
            </div>
        </div>
    );
}
