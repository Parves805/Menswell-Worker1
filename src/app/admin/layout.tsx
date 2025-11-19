'use client';

import * as React from 'react';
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
  ExternalLink,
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
  { title: 'আয়/ব্যয়', href: '/admin/investments', icon: <TrendingUp /> },
  { title: 'ক্যাটাগরি', href: '/admin/categories', icon: <Shapes /> },
  { title: 'স্লাইডার', href: '/admin/slider', icon: <ImageIcon /> },
  { title: 'চ্যাট', href: '/admin/chat', icon: <MessageSquare /> },
  { title: 'বিজ্ঞপ্তি', href: '/admin/notifications', icon: <Bell /> },
  { title: 'প্রোফাইল', href: '/admin/profile', icon: <User /> },
  { title: 'সেটিংস', href: '/admin/settings', icon: <Settings /> },
];

function AdminNav({ onLinkClick }: { onLinkClick?: () => void }) {
    const pathname = usePathname();
    const firestore = useFirestore();
    
    const settingsDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'global') : null, [firestore]);
    const { data: settings } = useDoc<AppSettings>(settingsDocRef);
    const companyName = settings?.companyName || 'অ্যাডমিন প্যানেল';
    const companyLogoUrl = settings?.adminLogoUrl || settings?.logoUrl;
    const companyLogo = companyLogoUrl ? <Image src={companyLogoUrl} alt={companyName} width={32} height={32} unoptimized /> : null;

    const handleLinkClick = () => {
        if(onLinkClick) {
            onLinkClick();
        }
    };

    return (
        <nav className="flex flex-col gap-1 p-4 text-base font-medium">
            <Link
                href="/admin/dashboard"
                onClick={handleLinkClick}
                className="flex items-center gap-3 text-base font-semibold mb-4 border-b pb-4 text-primary"
            >
                {companyLogo && <div className="size-8 relative bg-white p-1 rounded-full">{companyLogo}</div>}
                <span className="text-base">{companyName}</span>
            </Link>
            {mainNavItems.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-1.5 text-muted-foreground transition-colors hover:text-primary',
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

const ADMIN_EMAIL = 'mafuz@gmail.com';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const pathname = usePathname();
  
  React.useEffect(() => {
    if (isUserLoading) {
      return; 
    }
    const isLoginPage = pathname === '/admin/login';
    
    if (!user && !isLoginPage) {
      router.replace('/admin/login');
    } else if (user && user.email !== ADMIN_EMAIL) {
      // If a non-admin is somehow here, send them to the user dashboard.
      router.replace('/dashboard');
    } else if (user && user.email === ADMIN_EMAIL && isLoginPage) {
      // If the admin is logged in and on the login page, send to dashboard.
      router.replace('/admin/dashboard');
    }
  }, [user, isUserLoading, router, pathname]);

  const handleLogout = React.useCallback(() => {
    if (auth) {
      auth.signOut().then(() => router.replace('/admin/login'));
    }
  }, [auth, router]);
  
  const isLoginPage = pathname === '/admin/login';

  // While loading auth state, or if the user is not an authorized admin, show a loading screen.
  // This prevents flashing the admin UI to unauthorized users.
  if (isUserLoading || (!user && !isLoginPage) || (user && user.email !== ADMIN_EMAIL && !isLoginPage)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted">
        <p>অ্যাডমিন প্যানেল লোড হচ্ছে...</p>
      </div>
    );
  }
  
  // Special case to render only the login page without the layout.
  if (isLoginPage) {
     return (
        <div className="flex min-h-screen items-center justify-center bg-muted">
          {children}
        </div>
      );
  }

  // Render the full admin layout for the authenticated admin.
  return (
    <div className="admin-panel">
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
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                  <PanelLeft className="h-5 w-5" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col p-0 overflow-y-auto">
                 <AdminNav onLinkClick={() => setIsSheetOpen(false)} />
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
                <DropdownMenuItem asChild>
                  <Link href="/" target="_blank" rel="noopener noreferrer">
                    ব্যবহারকারী প্যানেল দেখুন
                    <ExternalLink className='ml-auto h-4 w-4'/>
                  </Link>
                </DropdownMenuItem>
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
    </div>
  );
}
