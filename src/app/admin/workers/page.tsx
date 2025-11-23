
'use client';

import React from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserPlus } from 'lucide-react';
import type { Worker, AdvancePayment, AppSettings } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, getDocs, doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { WorkerCard } from '@/components/admin/workers/WorkerCard';
import { AddWorkerDialog } from '@/components/admin/workers/AddWorkerDialog';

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

export default function WorkersPage() {
  const firestore = useFirestore();
  const [advances, setAdvances] = React.useState<Map<string, number>>(new Map());
  const [isLoadingAdvances, setIsLoadingAdvances] = React.useState(true);
  const [isAddWorkerOpen, setIsAddWorkerOpen] = React.useState(false);

  const workersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'workers');
  }, [firestore]);
  const { data: workers, isLoading: isLoadingWorkers, setData: setWorkers } = useCollection<Worker>(workersQuery);

  const settingsDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'global');
  }, [firestore]);
  const { data: settings } = useDoc<AppSettings>(settingsDocRef);


  const fetchAdvances = React.useCallback(async () => {
    if (!workers || !firestore) return;
    
    setIsLoadingAdvances(true);
    const advancesMap = new Map<string, number>();

    for (const worker of workers) {
      const advancesColRef = collection(firestore, `workers/${worker.id}/advancePayments`);
      const q = query(advancesColRef, where('deducted', '==', false));
      
      try {
        const querySnapshot = await getDocs(q);
        const totalAdvance = querySnapshot.docs.reduce((sum, doc) => sum + doc.data().amount, 0);
        advancesMap.set(worker.id, totalAdvance);
      } catch (e) {
        console.error(`Failed to fetch advances for worker ${worker.id}`, e);
        advancesMap.set(worker.id, 0); // Default to 0 on error
      }
    }
    setAdvances(advancesMap);
    setIsLoadingAdvances(false);
  }, [workers, firestore]);

  React.useEffect(() => {
    if (workers) {
        fetchAdvances();
    }
  }, [workers, fetchAdvances]);
  
  const handleWorkerAdded = (newWorker: Worker) => {
    if (setWorkers) {
        setWorkers((prevWorkers) => (prevWorkers ? [newWorker, ...prevWorkers] : [newWorker]));
    }
  };


  return (
    <>
    <AddWorkerDialog 
        isOpen={isAddWorkerOpen} 
        onOpenChange={setIsAddWorkerOpen} 
        onWorkerAdded={handleWorkerAdded} 
    />
    <div className='space-y-6'>
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>কর্মী পরিচালনা</CardTitle>
            <CardDescription>
              আপনার ফ্যাক্টরির সকল কর্মীদের তালিকা এবং তথ্য দেখুন।
            </CardDescription>
          </div>
           <Button onClick={() => setIsAddWorkerOpen(true)}>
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
                settings={settings}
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
    </>
  );
}
