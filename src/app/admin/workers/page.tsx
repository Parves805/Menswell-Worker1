
'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, UserPlus } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Worker } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

export default function WorkersPage() {
  const firestore = useFirestore();

  const workersQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'workers'), orderBy('joinDate', 'desc')) : null),
    [firestore]
  );
  const { data: workers, isLoading } = useCollection<Worker>(workersQuery);

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>কর্মী পরিচালনা</CardTitle>
            <CardDescription>
              আপনার ফ্যাক্টরির সকল কর্মীদের তালিকা এবং তথ্য দেখুন।
            </CardDescription>
          </div>
           <Button>
              <UserPlus className="mr-2 h-4 w-4" />
              নতুন কর্মী যোগ করুন
            </Button>
        </CardHeader>
      </Card>
      
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
                <Card key={i}>
                    <CardContent className="pt-6 flex flex-col items-center text-center">
                        <Skeleton className="h-20 w-20 rounded-full" />
                        <Skeleton className="h-5 w-32 mt-4" />
                        <Skeleton className="h-4 w-24 mt-2" />
                    </CardContent>
                    <CardFooter className='flex-col items-center gap-2 pt-4'>
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-9 w-full mt-2" />
                    </CardFooter>
                </Card>
            ))}
        </div>
      )}

      {!isLoading && workers && workers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {workers.map((worker) => (
            <Card key={worker.id} className="flex flex-col text-center">
              <CardContent className="pt-6 flex-1 flex flex-col items-center">
                <Avatar className="h-20 w-20 mb-4">
                  <AvatarImage src={worker.photo} alt={worker.name} />
                  <AvatarFallback>{worker.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <h3 className="text-lg font-semibold">{worker.name}</h3>
                <p className="text-sm text-muted-foreground">{worker.designation}</p>
              </CardContent>
              <CardFooter className='flex-col items-center gap-2 pt-4 border-t'>
                 <p className="text-xs text-muted-foreground">
                    যোগদান: {new Date(worker.joinDate).toLocaleDateString('bn-BD')}
                </p>
                <Button className="w-full mt-2">বিস্তারিত দেখুন</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
         !isLoading && (
             <Card className="flex flex-col items-center justify-center py-20">
                <CardHeader className="text-center">
                    <CardTitle>কোনো কর্মী পাওয়া যায়নি</CardTitle>
                    <CardDescription>নতুন কর্মী যোগ করতে উপরের বাটনে ক্লিক করুন।</CardDescription>
                </CardHeader>
             </Card>
         )
      )}
    </div>
  );
}
