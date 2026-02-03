'use client'

import { signOut } from '@/app/lib/actions/auth'
import { Button } from '@/components/ui/button'
import { LogOut } from 'lucide-react'

export function LogOutButton() {
    return (
        <Button
            variant="ghost"
            className="w-full justify-start text-slate-500 hover:text-red-500 hover:bg-red-50"
            onClick={() => signOut()}
        >
            <LogOut className="mr-3 h-4 w-4" />
            Sign Out
        </Button>
    )
}
