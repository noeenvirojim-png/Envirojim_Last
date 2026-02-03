'use client'

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { login } from '@/app/lib/actions/auth';
import { useState } from 'react';

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(formData: FormData) {
        setIsLoading(true);
        setError(null);

        const result = await login(formData);

        if (result?.error) {
            setError(result.error);
            setIsLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
            <div className="glass-card w-full max-w-md space-y-8 rounded-2xl p-8 shadow-2xl">
                <div className="text-center">
                    <h1 className="text-3xl font-bold tracking-tight text-white">EnviroJim</h1>
                    <p className="mt-2 text-sm text-slate-300">Sign in to your platform</p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg text-sm text-center">
                        {error}
                    </div>
                )}

                <form action={handleSubmit} className="mt-8 space-y-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-slate-200">Email</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="tech@envirojim.com"
                                className="bg-white/10 text-white placeholder:text-slate-400 border-white/20 focus-visible:ring-brand-primary"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-slate-200">Password</Label>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                className="bg-white/10 text-white placeholder:text-slate-400 border-white/20 focus-visible:ring-brand-primary"
                                required
                            />
                        </div>
                    </div>

                    <Button
                        type="submit"
                        variant="premium"
                        className="w-full py-6 text-lg"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Authenticating...' : 'Sign In'}
                    </Button>
                </form>

                <div className="text-center text-xs text-slate-500">
                    Protected by EnviroJim RBAC System v2.0
                </div>
            </div>
        </div>
    );
}
