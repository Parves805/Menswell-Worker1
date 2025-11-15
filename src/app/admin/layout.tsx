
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
  User,
  Image as ImageIcon,
  PanelLeft,
} from 'lucide-react';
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
import { GarmentFlowIcon } from '@/components/icons';
import type { NavItem } from '@/lib/types';
import { useAuth, useUser } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';


const mainNavItems: NavItem[] = [
  { title: 'ড্যাশবোর্ড', href: '/admin/dashboard', icon: <Home /> },
  { title: 'কর্মী', href: '/admin/workers', icon: <Users /> },
  { title: 'উৎপাদন', href: '/admin/production', icon: <Scissors /> },
  { title: 'উৎপাদন অনুরোধ', href: '/admin/production-requests', icon: <CheckSquare /> },
  { title: 'অ্যাডভান্স অনুরোধ', href: '/admin/advance-requests', icon: <Wallet /> },
  { title: 'কর্মীর অগ্রিম', href: '/admin/expenses', icon: <Wallet /> },
  { title: 'ক্যাটাগরি', href: '/admin/categories', icon: <Shapes /> },
  { title: 'স্লাইডার', href: '/admin/slider', icon: <ImageIcon /> },
  { title: 'চ্যাট', href: '/admin/chat', icon: <MessageSquare /> },
  { title: 'বিজ্ঞপ্তি', href: '/admin/notifications', icon: <Bell /> },
  { title: 'সেটিংস', href: '/admin/settings', icon: <Settings /> },
];

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    if (isUserLoading) {
      return; 
    }
    if (!user && pathname !== '/admin/login') {
      router.replace('/admin/login');
    } else if (user && pathname === '/admin/login') {
      router.replace('/admin/dashboard');
    }
  }, [user, isUserLoading, pathname, router]);


  const handleLogout = () => {
    if (auth) {
      auth.signOut().then(() => router.push('/admin/login'));
    }
  };

  // The login page manages its own state and doesn't need the full layout.
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // For all other pages, show a loading screen until auth state is confirmed.
  if (isUserLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>অ্যাডমিন প্যানেল লোড হচ্ছে...</p>
      </div>
    );
  }
  
  return (
    <div className="admin-panel flex min-h-screen w-full bg-muted/40">
        <aside className="hidden h-screen flex-col border-r bg-background sm:flex sticky top-0">
            <nav className="flex flex-col gap-4 p-4 sm:py-4">
                 <Link
                    href="/admin/dashboard"
                    className="group flex h-9 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-full md:text-base"
                    >
                    <GarmentFlowIcon className="h-4 w-4 transition-all group-hover:scale-110" />
                    <span>গার্মেন্টফ্লো</span>
                </Link>
                {mainNavItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                            pathname.startsWith(item.href) && 'bg-muted text-primary'
                        )}
                        >
                        {item.icon}
                        {item.title}
                    </Link>
                ))}
            </nav>
        </aside>
        <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14 flex-1">
             <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
                <Sheet>
                    <SheetTrigger asChild>
                    <Button size="icon" variant="outline" className="sm:hidden">
                        <PanelLeft className="h-5 w-5" />
                        <span className="sr-only">নেভিগেশন মেনু</span>
                    </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="sm:max-w-xs">
                        <nav className="grid gap-6 text-lg font-medium">
                            <Link
                                href="/admin/dashboard"
                                className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
                            >
                                <GarmentFlowIcon className="h-5 w-5 transition-all group-hover:scale-110" />
                                <span className="sr-only">গার্মেন্টফ্লো</span>
                            </Link>
                            {mainNavItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        'flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground',
                                        pathname.startsWith(item.href) && 'text-foreground'
                                    )}
                                    >
                                    {item.icon}
                                    {item.title}
                                </Link>
                            ))}
                        </nav>
                    </SheetContent>
                </Sheet>
                
                <div className="ml-auto flex items-center gap-2">
                    <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                        variant="outline"
                        size="icon"
                        className="overflow-hidden rounded-full"
                        >
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={user.photoURL ?? "https://picsum.photos/seed/admin/40/40"} alt="অ্যাডমিনের ছবি" />
                            <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>{user.displayName ?? user.email}</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleLogout}>লগআউট</DropdownMenuItem>
                    </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>
            <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
                {children}
            </main>
        </div>
    </div>
  );
}


export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
      <AdminLayoutContent>{children}</AdminLayoutContent>
  )
}
