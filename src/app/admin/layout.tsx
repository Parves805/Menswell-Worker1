
'use client';

import * as React from 'react';
import { useEffect } from 'react'; // Added useEffect import
import Link from 'next/link';
import {
  Bell,
  Home,
  Users,
  Settings,
  LogOut,
  Scissors,
  MessageSquare,
  Shapes,
  Wallet,
  CheckSquare,
  Image as ImageIcon,
  User,
  PanelLeft,
  Hourglass,
  Briefcase,
  TrendingUp,
} from 'lucide-react';
import Image from 'next/image';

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
import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { doc } from 'firebase/firestore';


const mainNavItems: NavItem[] = [
  { title: 'ড্যাশবোর্ড', href: '/admin/dashboard', icon: <Home /> },
  { title: 'কর্মী', href: '/admin/workers', icon: <Users /> },
  { title: 'কাস্টমার', href: '/admin/customers', icon: <Briefcase /> },
  { title: 'উৎপাদন', href: '/admin/production', icon: <Scissors /> },
  { title: 'উৎপাদন অনুরোধ', href: '/admin/production-requests', icon: <CheckSquare /> },
  { title: 'অ্যাডভান্স অনুরোধ', href: '/admin/advance-requests', icon: <Hourglass /> },
  { title: 'খরচ দিন', href: '/admin/expenses', icon: <Wallet /> },
  { title: 'আয়/ব্যয়', href: '/admin/investments', icon: <Wallet /> },
  { title: 'ক্যাটাগরি', href: '/admin/categories', icon: <Shapes /> },
  { title: 'স্লাইডার', href: '/admin/slider', icon: <ImageIcon /> },
  { title: 'চ্যাট', href: '/admin/chat', icon: <MessageSquare /> },
  { title: 'বিজ্ঞপ্তি', href: '/admin/notifications', icon: <Bell /> },
  { title: 'প্রোফাইল', href: '/admin/profile', icon: <User /> },
  { title: 'সেটিংস', href: '/admin/settings', icon: <Settings /> },
];

function AdminNav() {
    const pathname = usePathname();
    const firestore = useFirestore();
    const [isSheetOpen, setIsSheetOpen] = React.useState(false);


    const settingsDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'global') : null, [firestore]);
    const { data: settings } = useDoc<AppSettings>(settingsDocRef);
    const companyName = settings?.companyName || 'অ্যাডমিন প্যানেল';
    const companyLogoUrl = settings?.adminLogoUrl || settings?.logoUrl;
    const companyLogo = companyLogoUrl ? <Image src={companyLogoUrl} alt={companyName} width={32} height={32} unoptimized /> : null;

    return (
        <nav className="flex flex-col gap-2 p-4 text-lg font-medium">
            <Link
                href="/admin/dashboard"
                onClick={() => setIsSheetOpen(false)}
                className="flex items-center gap-3 text-lg font-semibold mb-4 border-b pb-4 text-primary"
            >
                {companyLogo && <div className="size-8 relative bg-white p-1 rounded-full">{companyLogo}</div>}
                <span>{companyName}</span>
            </Link>
            {mainNavItems.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsSheetOpen(false)}
                    className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-colors hover:text-primary',
                        pathname.startsWith(item.href) && 'bg-muted text-primary font-semibold'
                    )}
                >
                    {item.icon}
                    {item.title}
                </Link>
            ))}
        </nav>
    );
}


function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();
  
  const handleLogout = React.useCallback(() => {
    if (auth) {
      auth.signOut().then(() => router.replace('/admin/login'));
    }
  }, [auth, router]);
  
  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <aside className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
            <div className="flex-1 overflow-y-auto">
                <AdminNav />
            </div>
        </div>
      </aside>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                <PanelLeft className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col p-0">
               <AdminNav />
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1">
            {/* Optional: Add breadcrumbs or search here */}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user?.photoURL ?? "https://picsum.photos/seed/admin/40/40"} alt="অ্যাডমিনের ছবি" />
                  <AvatarFallback>{user?.email?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{user?.displayName ?? user?.email}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link href="/admin/profile">প্রোফাইল</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link href="/admin/settings">সেটিংস</Link></DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>লগআউট</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-muted/40">
          {children}
        </main>
      </div>
    </div>
  );
}


export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  const isLoginPage = pathname === '/admin/login';
  const isAdminUser = user?.email === 'mafuz@gmail.com';

  // This effect handles all authorization and redirection logic.
  useEffect(() => {
    // If auth state is still loading, do nothing and wait.
    if (isUserLoading) {
      return;
    }

    if (!user) {
      // CASE 1: No user is logged in.
      // If they are not already on the login page, redirect them there.
      if (!isLoginPage) {
        router.replace('/admin/login');
      }
    } else {
      // CASE 2: A user is logged in.
      if (isAdminUser) {
        // The user is the admin.
        // If they are somehow on the login page, redirect them to the dashboard.
        if (isLoginPage) {
          router.replace('/admin/dashboard');
        }
        // Otherwise, they are an admin on an admin page, so we do nothing.
      } else {
        // The user is NOT an admin.
        // They should not be in the /admin area at all.
        // Immediately redirect them to the user dashboard.
        router.replace('/dashboard');
      }
    }
  }, [user, isUserLoading, isAdminUser, isLoginPage, router]);


  // --- Render Logic ---

  // While loading, show a generic loading screen.
  if (isUserLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted">
        <p>অ্যাডমিন প্যানেল লোড হচ্ছে...</p>
      </div>
    );
  }
  
  // If the user is logged in and is the admin, and is not on the login page, render the full admin layout.
  if (isAdminUser && !isLoginPage) {
    return (
        <div className="admin-panel">
          <AdminLayoutContent>{children}</AdminLayoutContent>
        </div>
    );
  }

  // If the user is not logged in and is on the login page, render the login page itself.
  if (!user && isLoginPage) {
     return (
        <div className="flex min-h-screen items-center justify-center bg-muted">
          {children}
        </div>
      );
  }

  // This is the fallback state that shows a loading screen during the brief moment
  // of redirection if a non-admin or logged-out user hits an admin URL.
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <p>লোড হচ্ছে...</p>
    </div>
  );
}
