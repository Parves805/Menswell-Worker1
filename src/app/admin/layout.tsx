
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
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset } from '@/components/ui/sidebar';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { doc } from 'firebase/firestore';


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
  { title: 'প্রোফাইল', href: '/admin/profile', icon: <User /> },
  { title: 'সেটিংস', href: '/admin/settings', icon: <Settings /> },
];

// Hardcoded admin email for role checking
const ADMIN_EMAIL = 'admin@garmentflow.com';

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const firestore = useFirestore();

  const settingsDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'global') : null, [firestore]);
  const { data: settings } = useDoc<AppSettings>(settingsDocRef);
  
  const companyName = settings?.companyName || '';
  const companyLogoUrl = settings?.adminLogoUrl || settings?.logoUrl;
  const companyLogo = companyLogoUrl ? <Image src={companyLogoUrl} alt={companyName || 'Company Logo'} width={32} height={32} /> : null;


  const handleLogout = React.useCallback(() => {
    if (auth) {
      auth.signOut().then(() => router.replace('/admin/login'));
    }
  }, [auth, router]);

  React.useEffect(() => {
    if (isUserLoading) {
      return; 
    }
    
    // Logic for pages other than login
    if (pathname !== '/admin/login') {
        if (!user) {
            // Not logged in, redirect to login
            router.replace('/admin/login');
        } else if (user.email !== ADMIN_EMAIL) {
            // Logged in, but not an admin. Log them out and redirect.
            handleLogout();
        }
    }
    // Logic for the login page itself
    else if (user && user.email === ADMIN_EMAIL) {
        // If user is already logged in as admin and is on the login page, redirect to dashboard
        router.replace('/admin/dashboard');
    }
  }, [user, isUserLoading, pathname, router, handleLogout]);


  // The login page manages its own state and doesn't need the full layout.
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // For all other pages, show a loading screen until auth state is confirmed and role is verified.
  if (isUserLoading || !user || user.email !== ADMIN_EMAIL) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>অ্যাডমিন প্যানেল লোড হচ্ছে...</p>
      </div>
    );
  }
  
  return (
    <SidebarProvider>
    <Sidebar collapsible="icon" className="hidden lg:flex">
        <SidebarHeader>
             {(companyLogo || companyName) && (
                 <Button variant="ghost" className="text-xl font-semibold flex items-center gap-2 h-10 px-2" asChild>
                    <Link href="/admin/dashboard" className="flex items-center gap-2">
                        {companyLogo && <div className="size-8 relative">{companyLogo}</div>}
                        {companyName && <span className="text-primary">{companyName}</span>}
                    </Link>
                 </Button>
             )}
        </SidebarHeader>
        <SidebarContent>
            <SidebarMenu>
                {mainNavItems.map((item) => (
                    <SidebarMenuItem key={item.href}>
                         <SidebarMenuButton
                            asChild
                            isActive={pathname.startsWith(item.href)}
                            tooltip={item.title}
                         >
                            <Link href={item.href}>
                                {item.icon}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarContent>
    </Sidebar>
    <SidebarInset>
         <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button size="icon" variant="outline" className="lg:hidden">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-panel-left"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="9" x2="9" y1="3" y2="21"/></svg>
                        <span className="sr-only">Toggle Menu</span>
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="bg-primary text-primary-foreground lg:hidden">
                    <SidebarHeader>
                        {(companyLogo || companyName) && (
                            <Button variant="ghost" className="text-xl font-semibold flex items-center gap-2 h-10 px-2" asChild>
                                <Link href="/admin/dashboard" className="flex items-center gap-2">
                                    {companyLogo && <div className="size-8 relative">{companyLogo}</div>}
                                    {companyName && <span className="text-primary-foreground">{companyName}</span>}
                                </Link>
                            </Button>
                        )}
                    </SidebarHeader>
                    <SidebarContent>
                        <SidebarMenu>
                             {mainNavItems.map((item) => (
                                <SidebarMenuItem key={item.href}>
                                     <SidebarMenuButton
                                        asChild
                                        isActive={pathname.startsWith(item.href)}
                                        tooltip={item.title}
                                        className="text-primary-foreground/80 hover:text-primary-foreground data-[active=true]:bg-primary-foreground/10 data-[active=true]:text-primary-foreground"
                                     >
                                        <Link href={item.href}>
                                            {item.icon}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarContent>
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
                        <DropdownMenuItem asChild><Link href="/admin/profile">প্রোফাইল</Link></DropdownMenuItem>
                        <DropdownMenuItem onClick={handleLogout}>লগআউট</DropdownMenuItem>
                    </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>
            <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
                {children}
            </main>
    </SidebarInset>
</SidebarProvider>
  );
}


export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
      <div className="admin-panel">
        <AdminLayoutContent>{children}</AdminLayoutContent>
      </div>
  )
}
