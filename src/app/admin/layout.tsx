
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { FirebaseClientProvider, useUser } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import AdminPanelLayout from '@/components/admin/AdminPanelLayout';

const ADMIN_EMAIL = 'mafuz@gmail.com';

function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  React.useEffect(() => {
    if (isUserLoading) {
      return; // Wait until the user's auth state is loaded
    }

    if (!user) {
      // If no user is logged in, redirect to the admin login page.
      router.replace('/admin/login');
      return;
    }

    if (user.email !== ADMIN_EMAIL) {
      // If a non-admin user is logged in, also redirect to the admin login page.
      router.replace('/admin/login');
    }
  }, [user, isUserLoading, router]);

  // While loading or if the user is not the admin yet, show a loading screen.
  if (isUserLoading || !user || user.email !== ADMIN_EMAIL) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="space-y-4 w-full max-w-md">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  // If the user is the admin, render the actual admin panel layout.
  return <AdminPanelLayout>{children}</AdminPanelLayout>;
}


export default function RootAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FirebaseClientProvider>
        <AdminAuthGuard>{children}</AdminAuthGuard>
    </FirebaseClientProvider>
  );
}
