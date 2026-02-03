'use client'

import { useFormState, useFormStatus } from 'react-dom';
import { createMachine } from '@/app/lib/actions/machines'; // Ensure this path matches created file
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// Mock User ID provided by page wrapper
const initialState = { message: '', errors: {} };

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} variant="premium" className="w-full">
            {pending ? 'Creating Machine...' : 'Create Machine'}
        </Button>
    );
}

export default function MachineForm({ userId }: { userId: string }) {
    const createMachineWithId = createMachine.bind(null, userId);
    const [state, dispatch] = useFormState(createMachineWithId, initialState);

    return (
        <form action={dispatch} className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h3 className="mb-4 text-lg font-medium">Core Identification</h3>
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="serial_number">Serial Number *</Label>
                        <Input id="serial_number" name="serial_number" placeholder="ABC-12345" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="make">Make *</Label>
                        <Input id="make" name="make" placeholder="Caterpillar" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="model">Model *</Label>
                        <Input id="model" name="model" placeholder="320D" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="year">Year</Label>
                        <Input id="year" name="year" type="number" placeholder="2024" />
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h3 className="mb-4 text-lg font-medium">Location (Strict)</h3>
                <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                        <Label htmlFor="country">Country *</Label>
                        <Input id="country" name="country" placeholder="Canada" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="state_province">State / Province *</Label>
                        <Input id="state_province" name="state_province" placeholder="Quebec" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="city">City *</Label>
                        <Input id="city" name="city" placeholder="Montreal" required />
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h3 className="mb-4 text-lg font-medium">Technical Specs</h3>
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="engine_make">Engine Make</Label>
                        <Input id="engine_make" name="engine_make" placeholder="Perkins" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="engine_serial">Engine Serial</Label>
                        <Input id="engine_serial" name="engine_serial" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="current_hours">Current Hours</Label>
                        <Input id="current_hours" name="current_hours" type="number" defaultValue={0} />
                    </div>
                </div>
            </div>

            {state.message && (
                <div className="text-sm font-medium text-red-500">
                    {state.message}
                </div>
            )}

            <SubmitButton />
        </form>
    );
}
