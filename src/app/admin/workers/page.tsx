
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
import { UserPlus, Wallet } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Worker, AdvancePayment } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

const formatCurrency = (amount: number) => {
    const formatted = new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);

    if (formatted.endsWith('.০০')) {
        return formatted.slice(0, -3);
    }
    return formatted;
};

function WorkerCard({ worker }: { worker: Worker }) {
    const firestore = useFirestore();

    const advancesQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'workers', worker.id, 'advancePayments')) : null,
        [firestore, worker.id]
    );
    const { data: advances, isLoading: isLoadingAdvances } = useCollection<AdvancePayment>(advancesQuery);

    const totalAdvance = React.useMemo(() => {
        if (!advances) return 0;
        return advances.reduce((sum, advance) => sum + advance.amount, 0);
    }, [advances]);

    return (
        <Card key={worker.id} className="flex flex-col text-center">
            <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                    <p className='text-sm text-muted-foreground'>মোট অগ্রিম</p>
                    <Wallet className="h-4 w-4 text-muted-foreground" />
                </div>
                {isLoadingAdvances ? (
                    <Skeleton className="h-7 w-28 mt-1" />
                ) : (
                    <p className="text-2xl font-bold text-destructive">{formatCurrency(totalAdvance)}</p>
                )}
            </CardHeader>
            <CardContent className="pt-2 flex-1 flex flex-col items-center">
                <Avatar className="h-20 w-20 mb-4 border-2 border-primary">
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
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="w-full mt-2">বিস্তারিত দেখুন</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{worker.name}-এর অগ্রিম বিবরণ</DialogTitle>
                            <DialogDescription>
                                এই কর্মীর সমস্ত অগ্রিম লেনদেনের তালিকা নিচে দেওয়া হলো।
                            </DialogDescription>
                        </DialogHeader>
                        <div className="max-h-[60vh] overflow-y-auto mt-4 pr-2">
                           <div className='rounded-md border'>
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>তারিখ</TableHead>
                                        <TableHead className="text-right">পরিমাণ</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {isLoadingAdvances && <TableRow><TableCell colSpan={2} className='text-center h-24'>লোড হচ্ছে...</TableCell></TableRow>}
                                    {!isLoadingAdvances && advances && advances.length > 0 ? (
                                        advances.map(advance => (
                                            <TableRow key={advance.id}>
                                                <TableCell>{new Date(advance.date).toLocaleDateString('bn-BD')}</TableCell>
                                                <TableCell className='text-right'>{formatCurrency(advance.amount)}</TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        !isLoadingAdvances && (
                                             <TableRow>
                                                <TableCell colSpan={2} className="h-24 text-center">
                                                কোনো অগ্রিম লেনদেন পাওয়া যায়নি।
                                                </TableCell>
                                            </TableRow>
                                        )
                                    )}
                                     {!isLoadingAdvances && advances && advances.length > 0 && (
                                        <TableRow className='font-bold bg-muted'>
                                            <TableCell>সর্বমোট</TableCell>
                                            <TableCell className="text-right text-primary">{formatCurrency(totalAdvance)}</TableCell>
                                        </TableRow>
                                     )}
                                </TableBody>
                             </Table>
                           </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </CardFooter>
        </Card>
    );
}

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
                     <CardHeader className="pb-2">
                        <Skeleton className="h-5 w-24" />
                        <Skeleton className="h-7 w-28 mt-1" />
                    </CardHeader>
                    <CardContent className="pt-2 flex-1 flex flex-col items-center">
                        <Skeleton className="h-20 w-20 rounded-full" />
                        <Skeleton className="h-5 w-32 mt-4" />
                        <Skeleton className="h-4 w-24 mt-2" />
                    </CardContent>
                    <CardFooter className='flex-col items-center gap-2 pt-4 border-t'>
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
            <WorkerCard key={worker.id} worker={worker} />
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
