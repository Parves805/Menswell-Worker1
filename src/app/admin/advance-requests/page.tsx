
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
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, X, Eye } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  useCollection,
  useFirestore,
  useMemoFirebase,
  updateDocumentNonBlocking,
  addDocumentNonBlocking,
} from '@/firebase';
import { collection, query, doc, orderBy } from 'firebase/firestore';
import type { AdvancePaymentRequest } from '@/lib/types';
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

function RequestCard({
    request,
    onApprove,
    onReject,
    processingId
} : {
    request: AdvancePaymentRequest;
    onApprove: (request: AdvancePaymentRequest) => void;
    onReject: (request: AdvancePaymentRequest) => void;
    processingId: string | null;
}) {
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

    return (
        <Card>
            <CardContent className="p-4 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                            <AvatarImage src={`https://picsum.photos/seed/${request.workerId}/40/40`} alt={request.workerName} />
                            <AvatarFallback>{request.workerName?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{request.workerName}</p>
                            <p className="text-xs text-muted-foreground">
                                {new Date(request.requestedAt).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long' })}
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-lg font-bold text-primary">{formatCurrency(request.amount)}</p>
                        <Badge variant={getStatusVariant(request.status)} className="mt-1">{request.status}</Badge>
                    </div>
                </div>

                <div className="flex justify-end gap-2 items-center">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="ghost" size="sm"><Eye className="mr-2 h-4 w-4" /> বিস্তারিত দেখুন</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>অগ্রিম অনুরোধের বিস্তারিত</DialogTitle>
                                <DialogDescription>কর্মী {request.workerName}-এর দ্বারা করা অনুরোধ।</DialogDescription>
                            </DialogHeader>
                             <div className="space-y-3 pt-4 font-sans">
                                <div className="flex justify-between items-center border-b pb-2">
                                    <span className="text-sm text-muted-foreground">কর্মী</span>
                                    <span className="font-medium text-sm">{request.workerName}</span>
                                </div>
                                <div className="flex justify-between items-center border-b pb-2">
                                    <span className="text-sm text-muted-foreground">অনুরোধের তারিখ</span>
                                    <span className="font-medium text-sm">{new Date(request.requestedAt).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                </div>
                                <div className="flex justify-between items-center border-b pb-2">
                                    <span className="text-sm text-muted-foreground">স্ট্যাটাস</span>
                                    <Badge variant={getStatusVariant(request.status)}>{request.status}</Badge>
                                </div>
                                <div className="bg-muted p-4 rounded-md mt-4">
                                    <div className='flex justify-between items-center'>
                                        <span className="text-base font-semibold">অনুরোধকৃত পরিমাণ</span>
                                        <span className="font-bold text-xl text-primary">{formatCurrency(request.amount)}</span>
                                    </div>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                    {request.status === 'pending' && (
                    <>
                        <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600 hover:bg-green-50 hover:text-green-700 border-green-200 hover:border-green-300"
                            onClick={() => onApprove(request)}
                            disabled={processingId === request.id}
                        >
                            <Check className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200 hover:border-red-300"
                            onClick={() => onReject(request)}
                            disabled={processingId === request.id}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

function RequestsList({
  requests,
  isLoading,
  onApprove,
  onReject,
  processingId,
}: {
  requests: AdvancePaymentRequest[] | null;
  isLoading: boolean;
  onApprove: (request: AdvancePaymentRequest) => void;
  onReject: (request: AdvancePaymentRequest) => void;
  processingId: string | null;
}) {
  
  if (isLoading) {
    return (
        <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
                 <Card key={i}>
                    <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                                <Skeleton className="h-10 w-10 rounded-full" />
                                <div className='space-y-2'>
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-3 w-16" />
                                </div>
                            </div>
                            <div className="text-right space-y-2">
                                <Skeleton className="h-6 w-20 ml-auto" />
                                <Skeleton className="h-5 w-16 ml-auto" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
  }

  if (!requests || requests.length === 0) {
     return (
        <div className="flex flex-col items-center justify-center text-center h-48 rounded-md border border-dashed">
            <p className="text-muted-foreground">এই বিভাগে কোনো অনুরোধ পাওয়া যায়নি।</p>
        </div>
     );
  }

  return (
    <div className="space-y-3">
      {requests.map((request) => (
        <RequestCard 
            key={request.id}
            request={request}
            onApprove={onApprove}
            onReject={onReject}
            processingId={processingId}
        />
      ))}
    </div>
  );
}

export default function AdvanceRequestsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] =
    useState<'pending' | 'approved' | 'rejected'>('pending');

  const requestsQuery = useMemoFirebase(
    () =>
      firestore
        ? query(
            collection(firestore, 'advancePaymentRequests'),
            orderBy('requestedAt', 'desc')
          )
        : null,
    [firestore]
  );

  const { data: allRequests, isLoading } =
    useCollection<AdvancePaymentRequest>(requestsQuery);
    
  const filteredRequests = useMemo(() => {
    if (!allRequests) return null;
    return allRequests.filter(req => req.status === activeTab);
  }, [allRequests, activeTab]);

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

    // 1. Create the entry for the worker's advance payment record
    const approvedAdvance = {
      date: request.date,
      workerId: request.workerId,
      amount: request.amount,
      deducted: false, // This will be deducted from the next salary
    };

    // 2. Create the entry for the company's expense record
    const newExpense = {
        date: request.date,
        amount: request.amount,
        description: `Advance to ${request.workerName}`,
        category: 'Advance Payment',
    };

    const workerAdvanceColRef = collection(
      firestore,
      'workers',
      request.workerId,
      'advancePayments'
    );
    const expensesColRef = collection(firestore, 'expenses');
    const requestDocRef = doc(
      firestore,
      'advancePaymentRequests',
      request.id
    );

    try {
      // Add to worker's advance history
      await addDocumentNonBlocking(workerAdvanceColRef, approvedAdvance);
      
      // Add to company's expenses
      await addDocumentNonBlocking(expensesColRef, newExpense);

      // Update the original request status
      updateDocumentNonBlocking(requestDocRef, {
        status: 'approved',
        processedAt: new Date().toISOString(),
      });
      
      // Send a notification to the worker
      sendNotification(
        request.workerId,
        'অগ্রিম টাকার অনুরোধ অনুমোদিত',
        `আপনার ${formatCurrency(request.amount)} অগ্রিম টাকার অনুরোধটি অনুমোদিত হয়েছে।`
      );

      toast({
        title: 'অনুরোধ অনুমোদিত হয়েছে',
        description: `${request.workerName}-এর অগ্রিম অনুরোধ সফলভাবে যোগ করা হয়েছে এবং খরচ হিসেবে গণ্য করা হয়েছে।`,
      });
    } catch (err) {
      console.error('Approval Error:', err);
      toast({
        variant: 'destructive',
        title: 'অনুমোদন ব্যর্থ হয়েছে',
        description: 'অগ্রিম অনুমোদন করার সময় একটি সমস্যা হয়েছে।',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (request: AdvancePaymentRequest) => {
    if (!firestore) return;
    setProcessingId(request.id);

    const requestDocRef = doc(
      firestore,
      'advancePaymentRequests',
      request.id
    );

    try {
      updateDocumentNonBlocking(requestDocRef, {
        status: 'rejected',
        processedAt: new Date().toISOString(),
      });

      sendNotification(
        request.workerId,
        'অগ্রিম টাকার অনুরোধ বাতিল হয়েছে',
        `আপনার ${formatCurrency(request.amount)} অগ্রিম টাকার অনুরোধটি বাতিল করা হয়েছে।`
      );

      toast({
        variant: 'destructive',
        title: 'অনুরোধ বাতিল করা হয়েছে',
        description: `${request.workerName}-এর অগ্রিম অনুরোধ বাতিল করা হয়েছে।`,
      });
    } catch (err) {
      console.error('Rejection Error:', err);
      toast({
        variant: 'destructive',
        title: 'বাতিল করতে সমস্যা হয়েছে',
        description: 'অনুরোধটি বাতিল করার সময় একটি সমস্যা হয়েছে।',
      });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>অগ্রিম টাকার অনুরোধ</CardTitle>
        <CardDescription>
          কর্মীদের পাঠানো অগ্রিম টাকার অনুরোধগুলো অনুমোদন বা বাতিল করুন এবং ইতিহাস
          দেখুন।
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs
          defaultValue="pending"
          onValueChange={(value) =>
            setActiveTab(value as 'pending' | 'approved' | 'rejected')
          }
        >
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending">বিচারাধীন</TabsTrigger>
            <TabsTrigger value="approved">অনুমোদিত</TabsTrigger>
            <TabsTrigger value="rejected">বাতিল</TabsTrigger>
          </TabsList>
          <TabsContent value="pending">
            <RequestsList
              requests={filteredRequests}
              isLoading={isLoading}
              onApprove={handleApprove}
              onReject={handleReject}
              processingId={processingId}
            />
          </TabsContent>
          <TabsContent value="approved">
            <RequestsList
              requests={filteredRequests}
              isLoading={isLoading}
              onApprove={handleApprove}
              onReject={handleReject}
              processingId={processingId}
            />
          </TabsContent>
          <TabsContent value="rejected">
            <RequestsList
              requests={filteredRequests}
              isLoading={isLoading}
              onApprove={handleApprove}
              onReject={handleReject}
              processingId={processingId}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
