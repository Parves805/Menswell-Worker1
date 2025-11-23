'use client';

import * as React from 'react';
import { FirebaseClientProvider } from '@/firebase';
import AdminPanelLayout from '@/components/admin/AdminPanelLayout';
import { usePathname } from 'next/navigation';


export default function RootAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  
  // The login page is no longer needed, but this check is harmless
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }
  
  return (
    <FirebaseClientProvider>
        <AdminPanelLayout>{children}</AdminPanelLayout>
    </FirebaseClientProvider>
  );
}
