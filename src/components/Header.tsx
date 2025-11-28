'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogOut, Bookmark } from 'lucide-react';

export default function Header() {
    const router = useRouter();

    const handleLogout = () => {
        // For prototype, just clear local storage or cookie if we used one.
        // Since we are using simple state or maybe just assuming logged in for now,
        // we'll just redirect to login.
        // In a real app, call /api/auth/logout
        localStorage.removeItem('user');
        document.cookie = 'user=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        router.push('/login');
    };

    return (
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-14 items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-xl">
                    <Bookmark className="h-6 w-6 text-primary" />
                    <span>My Bookmarks</span>
                </div>
                <nav className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                    </Button>
                </nav>
            </div>
        </header>
    );
}
