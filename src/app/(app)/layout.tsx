'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Home,
  PlusSquare,
  MessageCircle,
  Wallet2,
  Bell,
  PanelLeft,
  User,
  Scissors
} from 'lucide-react';
import { TakaIcon } from '@/components/icons';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { usePathname } from 'next/navigation';
import { BottomNav } from '@/components/BottomNav';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import type { NavItem } from '@/lib/types';

const mainNavItems: NavItem[] = [
  { title: 'হোম', href: '/dashboard', icon: <Home /> },
  { title: 'দৈনিক এন্ট্রি', href: '/entry', icon: <PlusSquare /> },
  { title: 'সকল এন্ট্রি', href: '/all-entries', icon: <Scissors /> },
  { title: 'অগ্রিম', href: '/advances', icon: <TakaIcon /> },
  { title: 'চ্যাট', href: '/chat', icon: <MessageCircle /> },
];

const bottomNavItems: NavItem[] = [
    { title: 'হোম', href: '/dashboard', icon: <Home /> },
    { title: 'টাকার অনুরোধ', href: '/request-advance', icon: <Wallet2 /> },
    { title: 'চ্যাট', href: '/chat', icon: <MessageCircle /> },
    { title: 'নোটিফিকেশন', href: '/notifications', icon: <Bell /> },
    { title: 'অ্যাকাউন্ট', href: '/profile', icon: <User /> },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const companyName = "মেনসওয়েল";
  const companyLogo = null; // Placeholder

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetTrigger asChild>
                <Button
                    variant="outline"
                    size="icon"
                    className="shrink-0 md:hidden"
                >
                    <PanelLeft className="h-5 w-5" />
                    <span className="sr-only">Toggle navigation menu</span>
                </Button>
                </SheetTrigger>
                <SheetContent side="left" className="md:hidden bg-primary text-primary-foreground p-0">
                <nav className="grid gap-2 p-4 text-base font-medium">
                    {(companyLogo || companyName) && (
                        <Link
                            href="/dashboard"
                             onClick={() => setIsSheetOpen(false)}
                            className="flex items-center gap-2 text-base font-semibold mb-4 border-b border-primary-foreground/20 pb-4"
                        >
                            {companyLogo && <div className="h-8 w-8 relative bg-white rounded-full p-1">{companyLogo}</div>}
                            <span className="">{companyName}</span>
                        </Link>
                    )}
                    {mainNavItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsSheetOpen(false)}
                            className={cn(
                            'flex items-center gap-4 rounded-lg px-3 py-1.5 text-primary-foreground/80 transition-colors hover:text-primary-foreground hover:bg-primary-foreground/10',
                            pathname.startsWith(item.href) ? 'bg-primary-foreground/10 text-primary-foreground font-semibold' : ''
                            )}
                        >
                            {item.icon}
                            {item.title}
                        </Link>
                    ))}
                </nav>
                </SheetContent>
            </Sheet>

            <nav className="hidden md:flex md:items-center md:gap-4 lg:gap-6">
                {(companyLogo || companyName) && (
                    <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
                        {companyLogo && <div className="h-8 w-8 relative">{companyLogo}</div>}
                        {companyName && <span className="text-primary">{companyName}</span>}
                    </Link>
                )}
                {mainNavItems.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                    'text-sm font-medium transition-colors hover:text-primary',
                    pathname.startsWith(item.href) ? 'text-primary' : 'text-muted-foreground'
                    )}
                >
                    {item.title}
                </Link>
                ))}
            </nav>
          </div>
          <div className="ml-auto flex items-center gap-4">
             <Button asChild variant="outline">
                <Link href="/admin/dashboard">অ্যাডমিন প্যানেল</Link>
             </Button>
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 pb-20 md:pb-6">{children}</main>
        <BottomNav navItems={bottomNavItems} />
    </div>
  );
}
