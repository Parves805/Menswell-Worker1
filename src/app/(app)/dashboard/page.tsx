
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Scissors, Wallet2 } from 'lucide-react';
import { TakaIcon } from '@/components/icons';
import Link from 'next/link';
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { RecentProductionTable } from '@/components/RecentProductionTable';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, where, Timestamp, orderBy, doc } from 'firebase/firestore';
import React from 'react';
import { ProductionEntry, AdvancePayment, SliderImage, Expense, Worker } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function DashboardPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const workerDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'workers', user.uid);
  }, [firestore, user]);
  const { data: workerData, isLoading: isLoadingWorker } = useDoc<Worker>(workerDocRef);

  const firstDayOfMonth = React.useMemo(() => {
    const date = new Date();
    date.setDate(1);
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);

  const allEntriesQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
        collection(firestore, 'workers', user.uid, 'productionEntries')
    );
  }, [user, firestore]);

  const advancePaymentsQuery = useMemoFirebase(() => {
      if(!user || !firestore) return null;
      return query(
          collection(firestore, 'workers', user.uid, 'advancePayments')
      );
  }, [user, firestore]);

  const expensesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
        collection(firestore, 'expenses')
    );
  }, [firestore]);

  const sliderImagesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'sliderImages'), orderBy('createdAt', 'desc'));
  }, [firestore]);
  
  const { data: allEntries, isLoading: isLoadingAllEntries } = useCollection<ProductionEntry>(allEntriesQuery);
  const { data: allAdvances, isLoading: isLoadingAdvances } = useCollection<AdvancePayment>(advancePaymentsQuery);
  const { data: allExpenses, isLoading: isLoadingExpenses } = useCollection<Expense>(expensesQuery);
  const { data: sliderImages, isLoading: isLoadingSlider } = useCollection<SliderImage>(sliderImagesQuery);

  const totalProductionEarnings = React.useMemo(() => {
    if (!allEntries) return 0;
    return allEntries.reduce((sum, entry) => sum + (entry.total || 0), 0);
  }, [allEntries]);
  
  const totalAdvanceTaken = React.useMemo(() => {
    if (!allAdvances) return 0;
    return allAdvances.reduce((sum, advance) => sum + (advance.amount || 0), 0);
  }, [allAdvances]);

  const netEarnings = React.useMemo(() => {
    return totalProductionEarnings - totalAdvanceTaken;
  }, [totalProductionEarnings, totalAdvanceTaken]);
  
  const monthlyProduction = React.useMemo(() => {
    if (!allEntries) return 0;
    return allEntries
      .filter(entry => new Date(entry.date) >= firstDayOfMonth)
      .reduce((sum, entry) => sum + (entry.pieceCount || 0), 0);
  }, [allEntries, firstDayOfMonth]);
  
  const monthlyExpenses = React.useMemo(() => {
    if (!allExpenses) return 0;
    return allExpenses
        .filter(expense => new Date(expense.date) >= firstDayOfMonth)
        .reduce((sum, expense) => sum + expense.amount, 0);
  }, [allExpenses, firstDayOfMonth]);
  
  const monthlyAdvance = React.useMemo(() => {
    if (!allAdvances) return 0;
    return allAdvances
        .filter(advance => new Date(advance.date) >= firstDayOfMonth)
        .reduce((sum, advance) => sum + advance.amount, 0);
  }, [allAdvances, firstDayOfMonth]);


  return (
    <div className="flex flex-col gap-6">
      
      <Card className="w-full bg-primary text-primary-foreground border-none">
        <CardHeader>
          <CardTitle>
            স্বাগতম,{' '}
            {isLoadingWorker ? (
              <Skeleton className="inline-block h-8 w-32 bg-white/20" />
            ) : (
              <span>{workerData?.name ?? 'কর্মী'}!</span>
            )}
          </CardTitle>
          <CardDescription className="text-primary-foreground/80">
            আপনার কাজের সারসংক্ষেপ নিচে দেওয়া হলো।
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm">মোট আয়</p>
              {isLoadingAllEntries || isLoadingAdvances ? <Skeleton className="h-9 w-36 mt-1 bg-white/20" /> : (
                <p className={cn(
                    "text-3xl font-bold",
                    netEarnings < 0 && "text-destructive"
                )}>
                    {formatCurrency(netEarnings)}
                </p>
              )}
            </div>
            <Link href="/entry">
              <Button variant="secondary">নতুন এন্ট্রি করুন</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
      
       <Carousel
        opts={{
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent>
          {isLoadingSlider && (
             <CarouselItem>
              <Skeleton className="aspect-[16/7] w-full" />
            </CarouselItem>
          )}
          {!isLoadingSlider && sliderImages?.map((image) => (
            <CarouselItem key={image.id}>
               <Link href={image.link || '#'} target="_blank" rel="noopener noreferrer">
              <Card className="overflow-hidden border-none relative group">
                <CardContent className="p-0">
                  <div className="relative aspect-[16/7] w-full">
                    <Image
                      src={image.imageUrl}
                      alt={image.title || image.description || 'স্লাইডার ইমেজ'}
                      fill
                      className="object-cover"
                    />
                     <div className="absolute inset-0 flex flex-col justify-end p-6 bg-gradient-to-t from-black/60 to-transparent">
                        <h3 className="text-xl font-bold text-white [text-shadow:0_2px_4px_rgba(0,0,0,0.5)]">{image.title}</h3>
                        <p className="text-sm text-white/90 [text-shadow:0_1px_3px_rgba(0,0,0,0.5)]">{image.description}</p>
                     </div>
                  </div>
                </CardContent>
              </Card>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-black/30 hover:bg-black/50 border-none" />
        <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-black/30 hover-bg-black/50 border-none" />
      </Carousel>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Link href="/all-entries" className="transform transition-transform duration-200 hover:scale-105 group">
          <Card className="transition-colors group-hover:border-primary">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">চলতি মাসের সেলাই</CardTitle>
              <Scissors className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoadingAllEntries ? <Skeleton className="h-7 w-20" /> : (
                  <div className="text-2xl font-bold">{monthlyProduction.toLocaleString('bn-BD')} পিস</div>
              )}
               <p className="text-xs text-muted-foreground">এই মাসে মোট কাজ</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/expenses" className="transform transition-transform duration-200 hover:scale-105 group">
          <Card className="transition-colors group-hover:border-primary">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">চলতি মাসের খরচ</CardTitle>
              <Wallet2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
               {isLoadingExpenses ? <Skeleton className="h-7 w-28" /> : (
                <div className="text-2xl font-bold">
                  {formatCurrency(monthlyExpenses)}
                </div>
               )}
              <p className="text-xs text-muted-foreground">এই মাসে মোট খরচ</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/advances" className="transform transition-transform duration-200 hover:scale-105 group">
          <Card className="transition-colors group-hover:border-primary">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">চলতি মাসের অগ্রিম</CardTitle>
              <TakaIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
               {isLoadingAdvances ? <Skeleton className="h-7 w-28" /> : (
                  <div className="text-2xl font-bold text-destructive">
                  {formatCurrency(monthlyAdvance)}
                  </div>
               )}
              <p className="text-xs text-muted-foreground">এই মাসে মোট অগ্রিম</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <RecentProductionTable />
    </div>
  );
}
