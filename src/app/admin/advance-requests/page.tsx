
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
import { Badge } from '@/components/ui/badge';
import { Eye, Check, X } from 'lucide-react';
import {
  useCollection,
  useFirestore,
  useMemoFirebase,
  updateDocumentNonBlocking,
  addDocumentNonBlocking,
} from '@/firebase';
import { collection, query, doc, orderBy, where } from 'firebase/firestore';
import type { AdvancePaymentRequest, Worker } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';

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

const getStatusVariant = (status: string) => {
    switch (status) {
    case 'approved':
        return 'default';
    case 'rejected':
        return 'destructive';
    default:
        return 'secondary';
    }
};

function RequestsTable({ requests }: { requests: AdvancePaymentRequest[] }) {
    if (requests.length === 0) {
        return <p className="text-center text-muted-foreground py-4">কোনো অনুরোধ পাওয়া যায়নি।</p>;
    }

    return (
        <div className="rounded-md border mt-4">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>তারিখ</TableHead>
                        <TableHead className="text-right">পরিমাণ</TableHead>
                        <TableHead className="text-center">স্ট্যাটাস</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {requests.map(req => (
                        <TableRow key={req.id}>
                            <TableCell>{new Date(req.requestedAt).toLocaleDateString('bn-BD')}</TableCell>
                            <TableCell className="text-right">{formatCurrency(req.amount)}</TableCell>
                            <TableCell className="text-center">
                                <Badge variant={getStatusVariant(req.status)}>{req.status}</Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}

function WorkerDetailsDialog({ worker }: { worker: Worker }) {
    const firestore = useFirestore();
    const requestsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'advancePaymentRequests'),
            where('workerId', '==', worker.id),
            orderBy('requestedAt', 'desc')
        );
    }, [firestore, worker.id]);

    const { data: requests, isLoading } = useCollection<AdvancePaymentRequest>(requestsQuery);
    
    return (
        <DialogContent className="sm:max-w-lg">
            <DialogHeader>
                <DialogTitle>{worker.name}-এর অগ্রিম অনুরোধ</DialogTitle>
                <DialogDescription>
                    এই কর্মীর সকল অগ্রিম টাকার অনুরোধের তালিকা নিচে দেওয়া হলো।
                </DialogDescription>
            </DialogHeader>
            {isLoading ? (
                <div className='py-4'><Skeleton className="h-20 w-full" /></div>
            ) : requests ? (
                <RequestsTable requests={requests} />
            ) : null}
        </DialogContent>
    );
}


function WorkerCard({ worker, requests }: { worker: Worker, requests: AdvancePaymentRequest[] }) {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [processingId, setProcessingId] = useState<string | null>(null);

    const pendingRequests = useMemo(() => requests.filter(r => r.status === 'pending'), [requests]);
    const approvedCount = useMemo(() => requests.filter(r => r.status === 'approved').length, [requests]);
    const rejectedCount = useMemo(() => requests.filter(r => r.status === 'rejected').length, [requests]);
    
    const sendNotification = (workerId: string, title: string, message: string) => {
        if (!firestore) return;
        const notificationsCol = collection(firestore, 'workers', workerId, 'notifications');
        addDocumentNonBlocking(notificationsCol, {
          workerId,
          title,
          message,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
    };
    
    const handleApprove = async (request: AdvancePaymentRequest) => {
        if (!firestore) return;
        setProcessingId(request.id);
        const requestDocRef = doc(firestore, 'advancePaymentRequests', request.id);
        const workerAdvanceColRef = collection(firestore, 'workers', request.workerId, 'advancePayments');
        const expensesColRef = collection(firestore, 'expenses');
        try {
          await addDocumentNonBlocking(workerAdvanceColRef, {
            date: request.date,
            workerId: request.workerId,
            amount: request.amount,
            deducted: false,
          });
          await addDocumentNonBlocking(expensesColRef, {
              date: request.date,
              amount: request.amount,
              description: `Advance to ${request.workerName}`,
              category: 'Advance Payment',
          });
          updateDocumentNonBlocking(requestDocRef, { status: 'approved', processedAt: new Date().toISOString() });
          sendNotification(request.workerId, 'অগ্রিম টাকার অনুরোধ অনুমোদিত', `আপনার ${formatCurrency(request.amount)} অগ্রিম টাকার অনুরোধটি অনুমোদিত হয়েছে।`);
          toast({ title: 'অনুরোধ অনুমোদিত হয়েছে' });
        } catch (err) {
          console.error('Approval Error:', err);
          toast({ variant: 'destructive', title: 'অনুমোদন ব্যর্থ হয়েছে' });
        } finally {
          setProcessingId(null);
        }
    };

    const handleReject = async (request: AdvancePaymentRequest) => {
        if (!firestore) return;
        setProcessingId(request.id);
        const requestDocRef = doc(firestore, 'advancePaymentRequests', request.id);
        try {
          updateDocumentNonBlocking(requestDocRef, { status: 'rejected', processedAt: new Date().toISOString() });
          sendNotification(request.workerId, 'অগ্রিম টাকার অনুরোধ বাতিল হয়েছে', `আপনার ${formatCurrency(request.amount)} অগ্রিম টাকার অনুরোধটি বাতিল করা হয়েছে।`);
          toast({ variant: 'destructive', title: 'অনুরোধ বাতিল করা হয়েছে' });
        } catch (err) {
          console.error('Rejection Error:', err);
          toast({ variant: 'destructive', title: 'বাতিল করতে সমস্যা হয়েছে' });
        } finally {
          setProcessingId(null);
        }
    };


    return (
        <Card>
            <CardHeader className="flex-row items-center gap-4 p-4">
                 <Avatar className="h-12 w-12">
                    <AvatarImage src={worker.photo} alt={worker.name} />
                    <AvatarFallback>{worker.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                    <h3 className="font-semibold">{worker.name}</h3>
                    <p className="text-sm text-muted-foreground">{worker.designation}</p>
                </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
                <div className="flex justify-between items-center text-xs text-muted-foreground border-t pt-2">
                    <span>অনুমোদিত: <span className="font-bold text-green-600">{approvedCount}</span></span>
                    <span>বিচারাধীন: <span className="font-bold text-amber-600">{pendingRequests.length}</span></span>
                    <span>বাতিল: <span className="font-bold text-red-600">{rejectedCount}</span></span>
                </div>

                {pendingRequests.length > 0 && (
                    <div className="mt-4 space-y-2">
                        <h4 className="text-sm font-semibold">বিচারাধীন অনুরোধ:</h4>
                        {pendingRequests.map(request => (
                            <div key={request.id} className="flex justify-between items-center bg-muted/50 p-2 rounded-md">
                                <div>
                                    <span className="font-bold">{formatCurrency(request.amount)}</span>
                                    <span className="text-xs text-muted-foreground ml-2">{new Date(request.requestedAt).toLocaleDateString('bn-BD')}</span>
                                </div>
                                <div className="flex gap-2">
                                     <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-7 w-7 text-green-600"
                                        onClick={() => handleApprove(request)}
                                        disabled={processingId === request.id}
                                    >
                                        <Check className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-7 w-7 text-red-600"
                                        onClick={() => handleReject(request)}
                                        disabled={processingId === request.id}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                 <Dialog>
                    <DialogTrigger asChild>
                         <Button variant="outline" className="w-full mt-4">
                            <Eye className="mr-2 h-4 w-4" /> বিস্তারিত দেখুন
                        </Button>
                    </DialogTrigger>
                    <WorkerDetailsDialog worker={worker} />
                </Dialog>
            </CardContent>
        </Card>
    );
}


export default function AdvanceRequestsPage() {
  const firestore = useFirestore();

  const workersQuery = useMemoFirebase(
    () => firestore ? query(collection(firestore, 'workers'), orderBy('name', 'asc')) : null,
    [firestore]
  );
  const { data: workers, isLoading: isLoadingWorkers } = useCollection<Worker>(workersQuery);

  const requestsQuery = useMemoFirebase(
    () => firestore ? query(collection(firestore, 'advancePaymentRequests'), orderBy('requestedAt', 'desc')) : null,
    [firestore]
  );
  const { data: allRequests, isLoading: isLoadingRequests } = useCollection<AdvancePaymentRequest>(requestsQuery);

  const requestsByWorker = useMemo(() => {
    const map = new Map<string, AdvancePaymentRequest[]>();
    if (!allRequests) return map;
    allRequests.forEach(req => {
        if (!map.has(req.workerId)) {
            map.set(req.workerId, []);
        }
        map.get(req.workerId)!.push(req);
    });
    return map;
  }, [allRequests]);


  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader>
          <CardTitle>অগ্রিম টাকার অনুরোধ</CardTitle>
          <CardDescription>
            কর্মীদের পাঠানো অগ্রিম টাকার অনুরোধগুলো অনুমোদন বা বাতিল করুন এবং ইতিহাস দেখুন।
          </CardDescription>
        </CardHeader>
      </Card>
      
      {isLoadingWorkers || isLoadingRequests ? (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({length: 3}).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-32 w-full" /></CardContent></Card>
            ))}
         </div>
      ) : workers && workers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workers.map(worker => (
                <WorkerCard key={worker.id} worker={worker} requests={requestsByWorker.get(worker.id) || []} />
            ))}
        </div>
      ) : (
        <Card>
            <CardContent className="h-48 flex items-center justify-center">
                <p className="text-muted-foreground">কোনো কর্মী পাওয়া যায়নি।</p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}

    