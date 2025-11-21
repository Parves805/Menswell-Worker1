
'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser, useAuth } from '@/firebase';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/lib/types';
import {
    Home,
    Users,
    Settings,
    Bell,
    MessageCircle,
    LogOut,
    PanelLeft,
    Scissors,
    Send,
    Briefcase,
    TrendingUp,
    Wallet,
    BookImage
} from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

const mainNavItems: NavItem[] = [
  { title: 'ড্যাশবোর্ড', href: '/admin/dashboard', icon: <Home /> },
  { title: 'কর্মী', href: '/admin/workers', icon: <Users /> },
  { title: 'উৎপাদন অনুরোধ', href: '/admin/production-requests', icon: <Scissors /> },
  { title: 'অগ্রিম অনুরোধ', href: '/admin/advance-requests', icon: <Send /> },
  { title: 'সরাসরি খরচ', href: '/admin/expenses', icon: <Wallet /> },
  { title: 'কাস্টমার', href: '/admin/customers', icon: <Briefcase /> },
  { title: 'বিনিয়োগ', href: '/admin/investments', icon: <TrendingUp /> },
  { title: 'বিজ্ঞপ্তি', href: '/admin/notifications', icon: <Bell /> },
  { title: 'চ্যাট', href: '/admin/chat', icon: <MessageCircle /> },
];

const settingsNavItems: NavItem[] = [
  { title: 'ক্যাটাগরি', href: '/admin/categories', icon: <Scissors /> },
  { title: 'স্লাইডার', href: '/admin/slider', icon: <BookImage /> },
  { title: 'সাধারণ', href: '/admin/settings', icon: <Settings /> },
];

function MainNav({ items, onLinkClick }: { items: NavItem[], onLinkClick?: () => void }) {
    const pathname = usePathname();
    return (
        <nav className="grid gap-2 text-base font-medium">
            {items.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    onClick={onLinkClick}
                    className={cn(
                        'flex items-center gap-4 rounded-lg px-3 py-2 text-primary-foreground/80 transition-colors hover:text-primary-foreground hover:bg-primary-foreground/10',
                        pathname.startsWith(item.href) ? 'bg-primary-foreground/10 text-primary-foreground font-semibold' : ''
                    )}
                >
                    {item.icon}
                    {item.title}
                </Link>
            ))}
        </nav>
    );
}

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);

  const companyName = 'মেনসওয়েল';
  const companyLogo = '';

  const handleLogout = () => {
    if (auth) {
      signOut(auth);
    }
  };
  
  if (isUserLoading) {
    return (
        <div className="flex min-h-screen w-full items-center justify-center">
            <p>লোড হচ্ছে...</p>
        </div>
    )
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <div className="hidden border-r bg-primary text-primary-foreground md:flex md:flex-col">
            <div className="flex h-16 items-center border-b px-4 lg:px-6">
                <Link href="/admin/dashboard" className="flex items-center gap-2 font-semibold">
                     {companyLogo && <div className="h-8 w-8 relative bg-white rounded-full p-1"><Image src={companyLogo} alt="লোগো" fill /></div>}
                     <span className="text-lg">{companyName}</span>
                </Link>
            </div>
            <div className="flex-1 overflow-y-auto">
                <div className='p-4'>
                    <MainNav items={mainNavItems} />
                </div>
                <div className="mt-auto p-4">
                    <p className="text-xs text-primary-foreground/60 px-3 pb-2 font-medium">সেটিংস</p>
                    <MainNav items={settingsNavItems} />
                </div>
            </div>
        </div>
      <div className="flex flex-col">
        <header className="flex h-16 items-center gap-4 border-b bg-background px-4 lg:px-6 sticky top-0 z-10">
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                <PanelLeft className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col bg-primary text-primary-foreground p-0">
               <div className="flex h-16 items-center border-b px-4 lg:px-6">
                 <Link href="/admin/dashboard" onClick={() => setIsSheetOpen(false)} className="flex items-center gap-2 font-semibold">
                     {companyLogo && <div className="h-8 w-8 relative bg-white rounded-full p-1"><Image src={companyLogo} alt="লোগো" fill /></div>}
                     <span className="text-lg">{companyName}</span>
                </Link>
               </div>
               <div className="flex-1 overflow-y-auto">
                    <div className='p-4'>
                        <MainNav items={mainNavItems} onLinkClick={() => setIsSheetOpen(false)} />
                    </div>
                    <div className="mt-auto p-4">
                        <p className="text-xs text-primary-foreground/60 px-3 pb-2 font-medium">সেটিংস</p>
                        <MainNav items={settingsNavItems} onLinkClick={() => setIsSheetOpen(false)} />
                    </div>
                </div>
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1">
            {/* Can add a global search here if needed */}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full">
                <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.photoURL ?? `https://picsum.photos/seed/${user?.uid}/32/32`} alt={user?.displayName ?? "Admin"} />
                    <AvatarFallback>{user?.displayName?.charAt(0) ?? "A"}</AvatarFallback>
                </Avatar>
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                  {isUserLoading ? <Skeleton className="h-5 w-24" /> : user?.displayName}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/admin/profile">প্রোফাইল</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/admin/settings">সেটিংস</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                লগ-আউট
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex-1 p-4 lg:p-6 bg-muted/40">
            {children}
        </main>
      </div>
    </div>
  );
}

