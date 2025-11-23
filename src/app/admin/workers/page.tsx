
'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { UserPlus, Wallet, Phone, Calendar, Briefcase, Tag } from 'lucide-react';
import type { Worker, AdvancePayment } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

// Mock Data
const mockWorkers: Worker[] = Array.from({ length: 8 }, (_, i) => ({
    id: `w${i+1}`,
    name: `কর্মী ${i+1}`,
    photoUrl: `https://picsum.photos/seed/worker${i+1}/100/100`,
    designation: 'সুইং অপারেটর',
    department: 'সুইং',
    joinDate: new Date(2023, i, 15).toISOString(),
    basicSalary: 12000 + (i * 500),
    contact: `0170000000${i+1}`,
}));

const mockAdvances: { [workerId: string]: AdvancePayment[] } = {
    'w1': [{ id: 'adv1', workerId: 'w1', date: '2024-07-01', amount: 2000, deducted: false }],
    'w2': [{ id: 'adv2', workerId: 'w2', date: '2024-07-05', amount: 1500, deducted: false }],
};

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

function WorkerCard({ worker, totalAdvance, isLoadingAdvances }: { worker: Worker, totalAdvance: number, isLoadingAdvances: boolean }) {
    return (
        <Card key={worker.id} className="flex flex-col">
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-muted/50 rounded-t-lg">
                <CardTitle className="text-sm font-medium">মোট অগ্রিম</CardTitle>
                <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
             <CardContent className="pt-2 pb-4 bg-muted/50">
                {isLoadingAdvances ? (
                    <Skeleton className="h-7 w-28" />
                ) : (
                    <div className="text-2xl font-bold text-destructive">{formatCurrency(totalAdvance)}</div>
                )}
            </CardContent>
            
            <div className="p-6 flex flex-col items-center text-center flex-1">
                <Avatar className="h-24 w-24 mb-4 border-4 border-background ring-2 ring-primary">
                    <AvatarImage src={worker.photoUrl} alt={worker.name} />
                    <AvatarFallback>{worker.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <h3 className="text-xl font-bold">{worker.name}</h3>
                <p className="text-sm text-primary font-medium">{worker.designation}</p>
            </div>
            
            <div className="px-6 pb-6 text-sm text-muted-foreground space-y-3">
                 <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4" />
                    <span>যোগদান: {new Date(worker.joinDate).toLocaleDateString('bn-BD')}</span>
                </div>
                 <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4" />
                    <span>{worker.contact || 'N/A'}</span>
                </div>
                 <div className="flex items-center gap-3">
                    <Briefcase className="h-4 w-4" />
                    <span>বিভাগ: {worker.department || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-3">
                    <Tag className="h-4 w-4" />
                    <span>মূল বেতন: {formatCurrency(worker.basicSalary || 0)}</span>
                </div>
            </div>
        </Card>
    );
}

export default function WorkersPage() {
  const [advances, setAdvances] = React.useState<Map<string, number>>(new Map());
  const [isLoadingAdvances, setIsLoadingAdvances] = React.useState(true);

  const workers = mockWorkers;
  const isLoadingWorkers = false;

  const fetchAdvances = React.useCallback(async () => {
    if (!workers) return;
    
    setIsLoadingAdvances(true);
    const advancesMap = new Map<string, number>();

    // Simulate fetching
    setTimeout(() => {
        for (const worker of workers) {
            const workerAdvances = mockAdvances[worker.id] || [];
            let totalAdvance = 0;
            workerAdvances.forEach(adv => {
                totalAdvance += adv.amount;
            });
            advancesMap.set(worker.id, totalAdvance);
        }
        setAdvances(advancesMap);
        setIsLoadingAdvances(false);
    }, 500);

  }, [workers]);

  React.useEffect(() => {
    if (workers) {
        fetchAdvances();
    }
  }, [workers, fetchAdvances]);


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
      
      {isLoadingWorkers && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
                <Card key={i} className="flex flex-col">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-muted/50 rounded-t-lg">
                       <Skeleton className="h-4 w-20" />
                       <Skeleton className="h-4 w-4" />
                    </CardHeader>
                    <CardContent className="pt-2 pb-4 bg-muted/50">
                        <Skeleton className="h-7 w-28" />
                    </CardContent>
                    <div className="p-6 flex flex-col items-center text-center flex-1">
                        <Skeleton className="h-24 w-24 rounded-full mb-4" />
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                    <div className="px-6 pb-6 space-y-3">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                </Card>
            ))}
        </div>
      )}

      {!isLoadingWorkers && workers && workers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {workers.map((worker) => (
            <WorkerCard 
                key={worker.id} 
                worker={worker} 
                totalAdvance={advances.get(worker.id) || 0}
                isLoadingAdvances={isLoadingAdvances}
            />
          ))}
        </div>
      ) : (
         !isLoadingWorkers && (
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
