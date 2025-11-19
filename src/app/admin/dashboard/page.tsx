
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Scissors, Hourglass, Wallet2, TrendingUp } from 'lucide-react';
import { TakaIcon } from '@/components/icons';
import Link from 'next/link';
import React from 'react';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, getDocs } from 'firebase/firestore';
import { ProductionChart } from '@/components/admin/ProductionChart';
import { ActivityFeed } from '@/components/admin/ActivityFeed';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import type { Customer, Investment, ProductionEntry, AdvancePayment, Expense } from '@/lib/types';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function AdminDashboardPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const workersQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'workers') : null),
    [firestore]
  );
  const { data: workers, isLoading: isLoadingWorkers } = useCollection(workersQuery);
  
  const expensesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'expenses')) : null),
    [firestore]
  );
  const { data: expenses, isLoading: isLoadingExpenses } = useCollection<Expense>(expensesQuery);
  
  const customersQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'customers') : null),
    [firestore]
  );
  const { data: customers, isLoading: isLoadingCustomers } = useCollection<Customer>(customersQuery);
  
  const investmentsQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'investments') : null),
    [firestore]
  );
  const { data: investments, isLoading: isLoadingInvestments } = useCollection<Investment>(investmentsQuery);


  const [productionData, setProductionData] = React.useState<{ date: string; pieces: number }[]>([]);
  const [totalPieces, setTotalPieces] = React.useState(0);
  const [totalAdvance, setTotalAdvance] = React.useState(0);
  
  const {totalExpenses, monthlyExpenses} = React.useMemo(() => {
    if (!expenses) return { totalExpenses: 0, monthlyExpenses: 0 };

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    return expenses.reduce((acc, expense) => {
        const expenseDate = new Date(expense.date);
        acc.totalExpenses += expense.amount || 0;
        if (expenseDate >= firstDayOfMonth) {
            acc.monthlyExpenses += expense.amount || 0;
        }
        return acc;
    }, { totalExpenses: 0, monthlyExpenses: 0 });

  }, [expenses]);


  const totalIncome = React.useMemo(() => {
    if (!customers) return 0;
    return customers.reduce((sum, customer) => sum + (customer.totalBilled || 0), 0);
  }, [customers]);

  const totalInvestment = React.useMemo(() => {
    if (!investments) return 0;
    return investments.reduce((sum, investment) => sum + (investment.amount || 0), 0);
  }, [investments]);


  const fetchProductionAndAdvanceData = React.useCallback(async () => {
    if (!firestore || !workers) return;

    let totalPcs = 0;
    let totalAdv = 0;
    const prodDataMap = new Map<string, number>();

    for (const worker of workers) {
      const prodQuery = query(collection(firestore, 'workers', worker.id, 'productionEntries'));
      const advQuery = query(collection(firestore, 'workers', worker.id, 'advancePayments'));
      
      const [prodSnapshot, advSnapshot] = await Promise.all([
          getDocs(prodQuery),
          getDocs(advQuery)
      ]);

      prodSnapshot.forEach(doc => {
          const data = doc.data() as ProductionEntry;
          totalPcs += data.pieceCount || 0;
          const dateStr = new Date(data.date).toLocaleDateString('en-CA');
          prodDataMap.set(dateStr, (prodDataMap.get(dateStr) || 0) + (data.pieceCount || 0));
      });

      advSnapshot.forEach(doc => {
          const data = doc.data() as AdvancePayment;
          totalAdv += data.amount || 0;
      });
    }
    
    const prodData = Array.from(prodDataMap.entries()).map(([date, pieces]) => ({ date, pieces }));

    setTotalPieces(totalPcs);
    setTotalAdvance(totalAdv);
    setProductionData(prodData.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
  }, [firestore, workers]);


  React.useEffect(() => {
    if (workers) {
        fetchProductionAndAdvanceData();
    }
  }, [workers, fetchProductionAndAdvanceData]);


  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12 hidden sm:flex">
                <AvatarImage src={user?.photoURL ?? undefined} />
                <AvatarFallback>{user?.displayName?.charAt(0) ?? 'A'}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">স্বাগতম, {user?.displayName ?? 'অ্যাডমিন'}!</h1>
              <p className="text-muted-foreground">আপনার ফ্যাক্টরির কার্যক্রমের সারসংক্ষেপ।</p>
            </div>
        </div>
        <Link href="/admin/production">
          <Button>নতুন এন্ট্রি করুন</Button>
        </Link>
      </div>
      
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">মোট কর্মী</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div>
              <div className="text-2xl font-bold">{isLoadingWorkers ? <Skeleton className='h-8 w-12'/> : workers?.length ?? 0}</div>
              <p className="text-xs text-muted-foreground">নিবন্ধিত কর্মীর সংখ্যা</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <div className='flex flex-row items-center justify-between'>
              <CardTitle className="text-sm font-medium">আজকের উৎপাদন</CardTitle>
              <Scissors className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div>
              <div className="text-2xl font-bold">{totalPieces.toLocaleString('bn-BD')} পিস</div>
              <p className="text-xs text-muted-foreground">আজ সকল কর্মীর মোট কাজ</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <div className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">মোট অগ্রিম প্রদান</CardTitle>
              <TakaIcon className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div>
              <div className="text-2xl font-bold text-destructive">
                {formatCurrency(totalAdvance)}
              </div>
              <p className="text-xs text-muted-foreground">চলতি মাসে মোট প্রদান</p>
            </div>
          </CardContent>
        </Card>
        <Link href="/admin/expenses" className="transform transition-transform duration-200 hover:scale-105 group">
            <Card className="transition-colors group-hover:border-primary h-full">
                <CardHeader className="pb-2">
                  <div className='flex flex-row items-center justify-between'>
                    <CardTitle className="text-sm font-medium">চলতি মাসের খরচ</CardTitle>
                    <Wallet2 className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                    <div>
                      <div className="text-2xl font-bold">
                      {isLoadingExpenses ? <Skeleton className='h-8 w-24'/> : formatCurrency(monthlyExpenses)}
                      </div>
                      <p className="text-xs text-muted-foreground">এই মাসে মোট খরচ</p>
                    </div>
                </CardContent>
            </Card>
         </Link>
         <Link href="/admin/investments" className="transform transition-transform duration-200 hover:scale-105 group">
            <Card className="transition-colors group-hover:border-primary h-full">
                <CardHeader className="pb-2">
                  <div className='flex flex-row items-center justify-between'>
                    <CardTitle className="text-sm font-medium">সর্বমোট আয়</CardTitle>
                    <TakaIcon className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                    <div>
                      <div className="text-2xl font-bold text-green-600">
                      {isLoadingCustomers ? <Skeleton className='h-8 w-28'/> : formatCurrency(totalIncome)}
                      </div>
                      <p className="text-xs text-muted-foreground">এখন পর্যন্ত মোট আয়</p>
                    </div>
                </CardContent>
            </Card>
         </Link>
         <Link href="/admin/investments" className="transform transition-transform duration-200 hover:scale-105 group">
            <Card className="transition-colors group-hover:border-primary h-full">
                <CardHeader className="pb-2">
                  <div className='flex flex-row items-center justify-between'>
                    <CardTitle className="text-sm font-medium">সর্বমোট বিনিয়োগ</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                    <div>
                      <div className="text-2xl font-bold text-sky-600">
                      {isLoadingInvestments ? <Skeleton className='h-8 w-28'/> : formatCurrency(totalInvestment)}
                      </div>
                      <p className="text-xs text-muted-foreground">এখন পর্যন্ত মোট বিনিয়োগ</p>
                    </div>
                </CardContent>
            </Card>
         </Link>
         <Link href="/admin/expenses" className="transform transition-transform duration-200 hover:scale-105 group">
            <Card className="transition-colors group-hover:border-primary h-full">
                <CardHeader className="pb-2">
                  <div className='flex flex-row items-center justify-between'>
                    <CardTitle className="text-sm font-medium">সর্বমোট খরচ</CardTitle>
                    <Wallet2 className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                    <div>
                      <div className="text-2xl font-bold text-destructive">
                      {isLoadingExpenses ? <Skeleton className='h-8 w-28'/> : formatCurrency(totalExpenses)}
                      </div>
                      <p className="text-xs text-muted-foreground">এখন পর্যন্ত মোট খরচ</p>
                    </div>
                </CardContent>
            </Card>
         </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            <ProductionChart data={productionData} />
        </div>
        <div className="lg:col-span-1">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
