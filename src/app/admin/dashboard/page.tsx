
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
import { ProductionChart } from '@/components/admin/ProductionChart';
import { ActivityFeed } from '@/components/admin/ActivityFeed';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import type { Customer, Investment, ProductionEntry, AdvancePayment, Expense, Worker } from '@/lib/types';

// Mock Data
const mockWorkers: Worker[] = Array.from({ length: 5 }, (_, i) => ({
    id: `w${i+1}`,
    name: `কর্মী ${i+1}`,
    photoUrl: `https://picsum.photos/seed/worker${i+1}/40/40`,
    designation: 'সুইং অপারেটর',
    department: 'সুইং',
    joinDate: '2023-01-10T10:00:00Z',
    basicSalary: 12000,
    contact: `0170000000${i+1}`,
}));

const mockExpenses: Expense[] = [
    { id: 'e1', date: new Date().toISOString(), description: 'বিদ্যুৎ বিল', category: 'Utilities', amount: 8500 },
    { id: 'e2', date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), description: 'সুতা ক্রয়', category: 'Raw Materials', amount: 15000 },
];

const mockCustomers: Customer[] = Array.from({ length: 3 }, (_, i) => ({
    id: `c${i+1}`,
    name: `কাস্টমার ${i+1}`,
    contact: `0180000000${i+1}`,
    address: `Address ${i+1}`,
    totalBilled: (i+1) * 50000,
    totalPaid: (i+1) * 45000,
}));

const mockInvestments: Investment[] = [
    { id: 'i1', date: new Date().toISOString(), description: 'নতুন মেশিন', amount: 120000, category: 'Investment' },
];

const mockProductionData = [
    { date: '2024-07-16', pieces: 1200 },
    { date: '2024-07-17', pieces: 1500 },
    { date: '2024-07-18', pieces: 1300 },
    { date: '2024-07-19', pieces: 1800 },
    { date: '2024-07-20', pieces: 1650 },
    { date: '2024-07-21', pieces: 1700 },
    { date: '2024-07-22', pieces: 2100 },
];


const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function AdminDashboardPage() {
  const workers = mockWorkers;
  const isLoadingWorkers = false;
  const expenses = mockExpenses;
  const isLoadingExpenses = false;
  const customers = mockCustomers;
  const isLoadingCustomers = false;
  const investments = mockInvestments;
  const isLoadingInvestments = false;

  const totalPieces = mockProductionData.reduce((sum, item) => sum + item.pieces, 0);
  const totalAdvance = 25000; // Mock value
  const productionData = mockProductionData;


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


  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12 hidden sm:flex">
                <AvatarImage src={"https://picsum.photos/seed/admin/40/40"} />
                <AvatarFallback>A</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">স্বাগতম, অ্যাডমিন!</h1>
              <p className="text-muted-foreground">আপনার ফ্যাক্টরির কার্যক্রমের সারসংক্ষেপ।</p>
            </div>
        </div>
        <Link href="/admin/production">
          <Button>নতুন এন্ট্রি করুন</Button>
        </Link>
      </div>
      
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
        <Link href="/admin/workers" className="transform transition-transform duration-200 hover:scale-105 group">
            <Card className="transition-colors group-hover:border-primary h-full">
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
        </Link>
        <Link href="/admin/production-requests" className="transform transition-transform duration-200 hover:scale-105 group">
            <Card className="transition-colors group-hover:border-primary h-full">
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
        </Link>
        <Link href="/admin/advance-requests" className="transform transition-transform duration-200 hover:scale-105 group">
            <Card className="transition-colors group-hover:border-primary h-full">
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
        </Link>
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
