
'use client';

import React from 'react';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import type { Worker, ProductionEntry as ProductionEntryType } from '@/lib/types';
import { AddProductionEntryDialog } from '@/components/admin/AddProductionEntryDialog';
import { Skeleton } from '@/components/ui/skeleton';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

interface EnrichedProductionEntry extends ProductionEntryType {
  workerName: string;
}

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

const mockAllEntries: EnrichedProductionEntry[] = [
    { id: 'pe1', workerId: 'w1', workerName: 'কর্মী ১', date: '22/07/2024', categoryId: 'c1', categoryName: 'টি-শার্ট', pieceCount: 150, rate: 10, total: 1500 },
    { id: 'pe2', workerId: 'w2', workerName: 'কর্মী ২', date: '22/07/2024', categoryId: 'c2', categoryName: 'পোলো শার্ট', pieceCount: 120, rate: 12, total: 1440 },
    { id: 'pe3', workerId: 'w1', workerName: 'কর্মী ১', date: '21/07/2024', categoryId: 'c1', categoryName: 'টি-শার্ট', pieceCount: 100, rate: 10, total: 1000 },
]

export default function ProductionPage() {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [productionEntries, setProductionEntries] = React.useState<EnrichedProductionEntry[]>(mockAllEntries);
  const [isLoading, setIsLoading] = React.useState(false);

  const workers = mockWorkers;

  const handleEntryAdded = (newEntry: any) => {
    const enrichedEntry: EnrichedProductionEntry = {
        ...newEntry,
        date: new Date(newEntry.date).toLocaleDateString('bn-BD'),
    }
    setProductionEntries(prev => [enrichedEntry, ...prev]);
  };

  return (
    <>
      <AddProductionEntryDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onEntryAdded={handleEntryAdded}
      />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>উৎপাদন এন্ট্রি</CardTitle>
            <CardDescription>
              সকল কর্মীর কাজের হিসাব দেখুন এবং নতুন এন্ট্রি যোগ করুন।
            </CardDescription>
          </div>
          <Button onClick={() => setIsDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            এন্ট্রি যোগ করুন
          </Button>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>কর্মী</TableHead>
                  <TableHead>তারিখ</TableHead>
                  <TableHead>ক্যাটাগরি</TableHead>
                  <TableHead className="text-center">পিস</TableHead>
                  <TableHead className="text-center">দর</TableHead>
                  <TableHead className="text-right">মোট টাকা</TableHead>
                  <TableHead className="text-right">কার্যকলাপ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  Array.from({length: 5}).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-28" /></TableCell>
                        <TableCell className="text-center"><Skeleton className="h-5 w-10 mx-auto" /></TableCell>
                        <TableCell className="text-center"><Skeleton className="h-5 w-16 mx-auto" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto rounded-full" /></TableCell>
                    </TableRow>
                  ))
                )}
                {!isLoading && productionEntries.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      কোনো উৎপাদন এন্ট্রি পাওয়া যায়নি।
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && productionEntries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="font-medium">{entry.workerName}</TableCell>
                      <TableCell>{entry.date}</TableCell>
                      <TableCell>
                          <Badge variant="outline">{entry.categoryName}</Badge>
                      </TableCell>
                      <TableCell className="text-center">{entry.pieceCount}</TableCell>
                      <TableCell className="text-center">{formatCurrency(entry.rate)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(entry.total)}</TableCell>
                      <TableCell className="text-right">
                          <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                          </Button>
                      </TableCell>
                    </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
