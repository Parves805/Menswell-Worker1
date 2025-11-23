
'use client';

import * as React from 'react';
import AdminPanelLayout from '@/components/admin/AdminPanelLayout';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';

const ADMIN_EMAIL = 'mafuz@gmail.com';

function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  React.useEffect(() => {
    if (!isUserLoading) {
      if (!user) {
        // Not logged in, redirect to login
        router.replace('/login');
      } else if (user.email !== ADMIN_EMAIL) {
        // Logged in but not as admin, redirect to user dashboard
        router.replace('/dashboard');
      }
    }
  }, [user, isUserLoading, router]);

  // While loading, or if user is not the admin, show loading state
  if (isUserLoading || !user || user.email !== ADMIN_EMAIL) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted">
        <p>অ্যাডমিন প্যানেল লোড হচ্ছে...</p>
      </div>
    );
  }

  // If user is admin, render the admin layout
  return <AdminPanelLayout>{children}</AdminPanelLayout>;
}


export default function RootAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminAuthGuard>{children}</AdminAuthGuard>
  );
}
