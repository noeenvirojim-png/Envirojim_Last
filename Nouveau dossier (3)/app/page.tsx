import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Settings, Wrench } from "lucide-react";

export default function Home() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-white">
            <div className="flex flex-col items-center space-y-8 text-center">
                <div className="rounded-full bg-slate-800/50 p-4 ring-1 ring-slate-700">
                    <Wrench className="h-12 w-12 text-blue-500" />
                </div>

                <div className="space-y-4 max-w-lg">
                    <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
                        EnviroJim <span className="text-blue-500">Platform</span>
                    </h1>
                    <p className="mx-auto max-w-[700px] text-slate-400 md:text-xl">
                        Advanced diagnostic workflow and parts management system for industrial machinery.
                    </p>
                </div>

                <div className="flex gap-4">
                    <Link href="/login">
                        <Button size="lg" className="gap-2">
                            Login via Platform <ArrowRight className="h-4 w-4" />
                        </Button>
                    </Link>
                    <Link href="/dashboard">
                        <Button variant="outline" size="lg" className="gap-2">
                            Go to Dashboard <Settings className="h-4 w-4" />
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
