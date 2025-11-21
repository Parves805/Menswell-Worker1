
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Bell, Circle } from 'lucide-react';
import Image from 'next/image';
import type { Notification } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import React, { useEffect, useState } from 'react';

// Mock data
const mockNotifications: Notification[] = [
    { id: '1', workerId: 'w1', title: 'বেতন আপডেট', message: 'আপনার জুন মাসের বেতন পরিশোধ করা হয়েছে।', createdAt: '2024-07-01T10:00:00Z', isRead: false },
    { id: '2', workerId: 'w1', title: 'অগ্রিম অনুরোধ অনুমোদিত', message: 'আপনার ৩,০০০ টাকার অগ্রিম অনুরোধ অনুমোদিত হয়েছে।', createdAt: '2024-06-28T14:00:00Z', isRead: true, imageUrl: 'https://picsum.photos/seed/approval/400/200' },
    { id: '3', workerId: 'w1', title: 'উৎসবের বোনাস', message: 'ঈদ-উল-আযহা উপলক্ষে সকল কর্মীকে ৫,০০০ টাকা বোনাস দেওয়া হবে।', createdAt: '2024-06-10T11:00:00Z', isRead: true },
    { id: '4', workerId: 'w1', title: 'জরুরী মিটিং', message: 'আগামীকাল সকাল ১০টায় সকল কর্মীর উপস্থিতি বাধ্যতামূলক।', createdAt: '2024-07-22T18:00:00Z', isRead: false },
];

export default function NotificationsPage() {
  const [sortedNotifications, setSortedNotifications] = useState<Notification[] | null>(mockNotifications);
  const isLoading = false;

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      setSortedNotifications(prev => 
        prev?.map(n => n.id === notification.id ? { ...n, isRead: true } : n) || null
      );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell /> নোটিফিকেশন
        </CardTitle>
        <CardDescription>
          আপনার সাম্প্রতিক নোটিফিকেশনগুলো এখানে দেখুন।
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-start gap-4">
                <Skeleton className="mt-1 h-3 w-3 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
              </div>
            ))}
          </div>
        )}
        {!isLoading && sortedNotifications && sortedNotifications.length > 0 ? (
          <div className="flex flex-col gap-4">
            {sortedNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className={cn(
                  'flex cursor-pointer items-start gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50',
                  !notif.isRead && 'bg-blue-50 dark:bg-blue-900/20'
                )}
              >
                {!notif.isRead && (
                  <Circle className="mt-1 h-3 w-3 flex-shrink-0 fill-current text-primary" />
                )}
                <div className={cn('flex-1', notif.isRead && 'pl-7')}>
                  <p className="font-medium">{notif.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {notif.message}
                  </p>
                   {notif.imageUrl && (
                    <div className="relative mt-2 aspect-video w-full max-w-sm overflow-hidden rounded-md">
                        <Image src={notif.imageUrl} alt={notif.title} fill className="object-cover"/>
                    </div>
                  )}
                  <p className="mt-2 text-xs text-muted-foreground">
                    {notif.createdAt ? new Date(notif.createdAt).toLocaleDateString('bn-BD', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    }) : 'কিছুক্ষণ আগে'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !isLoading && (
            <div className="flex h-40 flex-col items-center justify-center text-center">
              <Bell className="h-10 w-10 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">
                আপনার কোনো নোটিফিকেশন নেই।
              </p>
            </div>
          )
        )}
      </CardContent>
    </Card>
  );
}
