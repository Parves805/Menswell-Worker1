'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Home,
  PlusSquare,
  MessageCircle,
  User,
  Wallet2,
  LogOut,
  Scissors,
  Bell,
  PanelLeft,
  ExternalLink,
} from 'lucide-react';
import { TakaIcon } from '@/components/icons';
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
import type { NavItem, AppSettings } from '@/lib/types';
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { BottomNav } from '@/components/BottomNav';
import { cn, HSLToHex } from '@/lib/utils';
import Image from 'next/image';
import { doc } from 'firebase/firestore';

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

const ADMIN_EMAIL = 'mafuz@gmail.com';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const firestore = useFirestore();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);

  const settingsDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'global') : null, [firestore]);
  const { data: settings } = useDoc<AppSettings>(settingsDocRef);
  
  const companyName = settings?.companyName || '';
  const companyLogo = settings?.logoUrl ? <Image src={settings.logoUrl} alt={companyName || 'Company Logo'} width={32} height={32} /> : null;

  React.useEffect(() => {
    if (settings?.themeColor) {
        const primaryHSL = `${settings.themeColor.h} ${settings.themeColor.s}% ${settings.themeColor.l}%`;
        document.documentElement.style.setProperty('--primary', primaryHSL);
    }
  }, [settings]);
  
  React.useEffect(() => {
    if (isUserLoading) {
      return; // Wait until user status is determined
    }
    if (!user) {
      router.replace('/login'); // Not logged in, send to main login page
    } else if (user.email === ADMIN_EMAIL) {
      router.replace('/admin/dashboard'); // Admin should not be in the user app section
    }
  }, [user, isUserLoading, router]);

  const handleLogout = React.useCallback(() => {
    if (auth) {
      auth.signOut().then(() => router.replace('/login'));
    }
  }, [auth, router]);
  
  // While loading or if user is not a regular user, show a loading screen.
  // This prevents rendering the user layout for an admin user before the redirect happens.
  if (isUserLoading || !user || user.email === ADMIN_EMAIL) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>লোড হচ্ছে...</p>
      </div>
    );
  }
  
  // Render the layout for a regular, authenticated user.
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
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Bell />
                  <span className="sr-only">নোটিফিকেশন</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                 <DropdownMenuLabel>নোটিফিকেশন</DropdownMenuLabel>
                 <DropdownMenuSeparator />
                 <DropdownMenuItem asChild><Link href="/notifications">সকল নোটিফিকেশন দেখুন</Link></DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-3 cursor-pointer p-1 h-auto rounded-full hover:bg-muted">
                    <Avatar className="h-9 w-9">
                    <AvatarImage src={user.photoURL ?? undefined} alt="ব্যবহারকারীর ছবি" />
                    <AvatarFallback>{user.displayName?.charAt(0).toUpperCase() ?? user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="hidden md:flex flex-col items-start">
                        <span className="text-sm font-medium text-foreground">{user.displayName}</span>
                         {user.email && <span className="text-xs text-muted-foreground">{user.email}</span>}
                    </div>
                </Button>

                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user.displayName ?? user.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link href="/profile">প্রোফাইল</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/settings">সেটিংস</Link></DropdownMenuItem>
                 <DropdownMenuItem asChild>
                  <Link href="/admin/dashboard" target="_blank" rel="noopener noreferrer">
                    অ্যাডমিন প্যানেল
                    <ExternalLink className='ml-auto h-4 w-4'/>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>লগআউট</span>
                </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 pb-20 md:pb-6">{children}</main>
        <BottomNav navItems={bottomNavItems} />
    </div>
  );
}
