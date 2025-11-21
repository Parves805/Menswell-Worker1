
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
  Scissors,
  Settings,
  LogOut,
} from 'lucide-react';
import Image from 'next/image';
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
import { usePathname, useRouter } from 'next/navigation';
import { BottomNav } from '@/components/BottomNav';
import { cn } from '@/lib/utils';
import type { NavItem, AppSettings } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { FirebaseClientProvider, useAuth, useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { doc, DocumentReference, DocumentData } from 'firebase/firestore';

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
];

function AppLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  
  // Memoize the doc ref. It only needs to be created once.
  // The useDoc hook will wait until firestore is available.
  const settingsDocRef = useMemoFirebase(() => {
    if (firestore) {
      return doc(firestore, 'settings', 'global');
    }
    return null;
  }, [firestore]);
  
  // The useDoc hook is now declarative. It will fetch when settingsDocRef is non-null.
  const { data: settings, isLoading: isLoadingSettings } = useDoc<AppSettings>(settingsDocRef);
  
  const handleLogout = () => {
    if (auth) {
      auth.signOut();
    }
  };

  React.useEffect(() => {
    if (!isUserLoading && !user) {
        router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  // Combined loading state to prevent premature rendering
  const isAppLoading = isUserLoading || isLoadingSettings;

  if (isUserLoading || !user) {
    return (
        <div className="flex min-h-screen w-full items-center justify-center">
            <p>লোড হচ্ছে...</p>
        </div>
    );
  }

  const companyName = settings?.companyName || 'মেনসওয়েল';
  const companyLogo = settings?.logoUrl;

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b bg-background px-4 sm:px-6">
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
                            {companyLogo && <div className="h-8 w-8 relative bg-white rounded-full p-1"><Image src={companyLogo} alt="লোগো" fill /></div>}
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
             {(companyLogo || companyName) && (
                <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
                    {companyLogo && <div className="h-8 w-8 relative"><Image src={companyLogo} alt="লোগো" fill /></div>}
                    {companyName && <span className="text-lg text-primary">{companyName}</span>}
                </Link>
            )}
          </div>
          <div className="flex items-center gap-4">
            <nav className="hidden md:flex md:items-center md:gap-4 lg:gap-6">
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
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="rounded-full"
                  >
                    <Avatar className="h-8 w-8">
                       <AvatarImage src={user?.photoURL ?? `https://picsum.photos/seed/${user?.uid}/32/32`} alt={user?.displayName ?? "User"} />
                       <AvatarFallback>{user?.displayName?.charAt(0) ?? "U"}</AvatarFallback>
                    </Avatar>
                    <span className="sr-only">Toggle user menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>
                    <p>{isUserLoading ? "লোড হচ্ছে..." : user?.displayName}</p>
                    <p className="text-xs text-muted-foreground font-normal">
                      {user?.email}
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="flex items-center gap-2">
                        <User className="h-4 w-4" /> প্রোফাইল
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="flex items-center gap-2">
                        <Settings className="h-4 w-4" /> সেটিংস
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2 text-destructive focus:bg-destructive/10 focus:text-destructive">
                    <LogOut className="h-4 w-4" /> লগ-আউট
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 pb-20 md:pb-6">{isAppLoading ? <p>সেটিংস লোড হচ্ছে...</p> : children}</main>
        <BottomNav navItems={bottomNavItems} />
    </div>
  );
}


export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseClientProvider>
      <AppLayoutContent>{children}</AppLayoutContent>
    </FirebaseClientProvider>
  )
}
