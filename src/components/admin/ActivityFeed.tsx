'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ActivityLog } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import { bn } from 'date-fns/locale';

// Mock Data
const mockActivities: ActivityLog[] = [
    { id: '1', userId: 'u1', userName: 'অ্যাডমিন', description: 'একটি নতুন কর্মী যোগ করেছেন', timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), activityType: 'create' },
    { id: '2', userId: 'u2', userName: 'কর্মী ১', description: 'একটি কাজের এন্ট্রি অনুরোধ করেছেন', timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), activityType: 'request' },
    { id: '3', userId: 'u1', userName: 'অ্যাডমিন', description: 'একটি অগ্রিম অনুরোধ অনুমোদন করেছেন', timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), activityType: 'approve' },
    { id: '4', userId: 'u3', userName: 'কর্মী ২', description: 'প্রোফাইল তথ্য আপডেট করেছেন', timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(), activityType: 'update' },
];

export function ActivityFeed() {
  const activities = mockActivities;
  const isLoading = false;

  const formatRelativeTime = (isoString: string) => {
    try {
      return formatDistanceToNow(new Date(isoString), { addSuffix: true, locale: bn });
    } catch (e) {
      return 'কিছুক্ষণ আগে';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>সাম্প্রতিক কার্যকলাপ</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading && (
            Array.from({length: 4}).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="grid gap-1 flex-1">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-3 w-1/4" />
                    </div>
                </div>
            ))
        )}
        {!isLoading && activities && activities.length > 0 ? activities.map((activity) => (
          <div key={activity.id} className="flex items-center gap-4">
            <Avatar className="h-9 w-9">
              <AvatarImage src={`https://picsum.photos/seed/${activity.userId}/40/40`} alt="Avatar" />
              <AvatarFallback>{activity.userName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="grid gap-1">
              <p className="text-sm font-medium leading-none">
                <span className="font-semibold">{activity.userName}</span> {activity.description}
              </p>
              <p className="text-sm text-muted-foreground">{formatRelativeTime(activity.timestamp)}</p>
            </div>
          </div>
        )) : (
            !isLoading && <p className='text-sm text-muted-foreground text-center py-10'>কোনো সাম্প্রতিক কার্যকলাপ নেই।</p>
        )}
      </CardContent>
    </Card>
  );
}
