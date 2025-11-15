
'use client';

import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Customer } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Briefcase, UserPlus } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function CustomersPage() {
  const firestore = useFirestore();

  const customersQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'customers'), orderBy('name', 'asc')) : null),
    [firestore]
  );
  const { data: customers, isLoading } = useCollection<Customer>(customersQuery);

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader className="flex-row justify-between items-center">
            <div>
                <CardTitle className="flex items-center gap-2">
                    <Briefcase />
                    কাস্টমার ম্যানেজমেন্ট
                </CardTitle>
                <CardDescription>
                    আপনার সকল কাস্টমারের তালিকা এবং তাদের বকেয়ার হিসাব দেখুন।
                </CardDescription>
            </div>
            <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                নতুন কাস্টমার যোগ করুন
            </Button>
        </CardHeader>
        <CardContent>
            <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>কাস্টমারের নাম</TableHead>
                  <TableHead>যোগাযোগ</TableHead>
                  <TableHead className="text-right">মোট বিল</TableHead>
                  <TableHead className="text-right">মোট পরিশোধ</TableHead>
                  <TableHead className="text-right">বকেয়া</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && Array.from({length: 5}).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                    </TableRow>
                ))}
                {!isLoading && customers?.map(customer => {
                    const balance = customer.totalBilled - customer.totalPaid;
                    return (
                    <TableRow key={customer.id}>
                        <TableCell className="font-medium flex items-center gap-3">
                             <Avatar className="h-9 w-9">
                                <AvatarImage src={`https://picsum.photos/seed/${customer.id}/40/40`} alt={customer.name} />
                                <AvatarFallback>{customer.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span>{customer.name}</span>
                        </TableCell>
                        <TableCell>{customer.contact}</TableCell>
                        <TableCell className="text-right">{formatCurrency(customer.totalBilled)}</TableCell>
                        <TableCell className="text-right text-green-600">{formatCurrency(customer.totalPaid)}</TableCell>
                        <TableCell className="text-right font-semibold text-destructive">{formatCurrency(balance)}</TableCell>
                    </TableRow>
                )})}
                {!isLoading && (!customers || customers.length === 0) && (
                     <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                        কোনো কাস্টমার পাওয়া যায়নি।
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
