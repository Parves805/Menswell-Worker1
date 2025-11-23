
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
import type { AdvancePaymentRequest, Worker } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';

// Mock Data
const mockWorkers: Worker[] = Array.from({ length: 3 }, (_, i) => ({
    id: `w${i+1}`,
    name: `কর্মী ${i+1}`,
    photoUrl: `https://picsum.photos/seed/worker${i+1}/40/40`,
    designation: 'সুইং অপারেটর',
    department: 'সুইং',
    joinDate: '2023-01-10T10:00:00Z',
    basicSalary: 12000,
    contact: `0170000000${i+1}`,
}));

const mockAllRequests: AdvancePaymentRequest[] = [
    { id: 'r1', workerId: 'w1', workerName: 'কর্মী ১', date: '2024-07-25T00:00:00.000Z', amount: 5000, status: 'pending', requestedAt: '2024-07-24T10:00:00.000Z' },
    { id: 'r2', workerId: 'w2', workerName: 'কর্মী ২', date: '2024-07-25T00:00:00.000Z', amount: 3000, status: 'pending', requestedAt: '2024-07-24T11:00:00.000Z' },
    { id: 'r3', workerId: 'w1', workerName: 'কর্মী ১', date: '2024-07-15T00:00:00.000Z', amount: 2000, status: 'approved', requestedAt: '2024-07-14T09:00:00.000Z', processedAt: '2024-07-14T12:00:00.000Z' },
    { id: 'r4', workerId: 'w3', workerName: 'কর্মী ৩', date: '2024-07-20T00:00:00.000Z', amount: 4000, status: 'rejected', requestedAt: '2024-07-19T14:00:00.000Z', processedAt: '2024-07-19T16:00:00.000Z' },
];

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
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
    const requests = mockAllRequests.filter(r => r.workerId === worker.id);
    const isLoading = false;
    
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


function WorkerCard({ worker, requests, onUpdateRequest }: { worker: Worker, requests: AdvancePaymentRequest[], onUpdateRequest: (id: string, status: 'approved' | 'rejected') => void }) {
    const { toast } = useToast();
    const [processingId, setProcessingId] = useState<string | null>(null);

    const pendingRequests = useMemo(() => requests.filter(r => r.status === 'pending'), [requests]);
    const approvedCount = useMemo(() => requests.filter(r => r.status === 'approved').length, [requests]);
    const rejectedCount = useMemo(() => requests.filter(r => r.status === 'rejected').length, [requests]);
    
    const handleApprove = async (request: AdvancePaymentRequest) => {
        setProcessingId(request.id);
        // Simulate API call
        setTimeout(() => {
          onUpdateRequest(request.id, 'approved');
          toast({ title: 'অনুরোধ অনুমোদিত হয়েছে' });
          setProcessingId(null);
        }, 500);
    };

    const handleReject = async (request: AdvancePaymentRequest) => {
        setProcessingId(request.id);
        // Simulate API call
        setTimeout(() => {
          onUpdateRequest(request.id, 'rejected');
          toast({ variant: 'destructive', title: 'অনুরোধ বাতিল করা হয়েছে' });
          setProcessingId(null);
        }, 500);
    };


    return (
        <Card>
            <CardHeader className="flex-row items-center gap-4 p-4">
                 <Avatar className="h-12 w-12">
                    <AvatarImage src={worker.photoUrl} alt={worker.name} />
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
  const [workers, setWorkers] = useState<Worker[]>(mockWorkers);
  const [allRequests, setAllRequests] = useState<AdvancePaymentRequest[]>(mockAllRequests);
  const [isLoadingWorkers, setIsLoadingWorkers] = useState(false);
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);

  const handleUpdateRequest = (requestId: string, status: 'approved' | 'rejected') => {
      setAllRequests(prev => prev.map(req => 
          req.id === requestId ? { ...req, status } : req
      ));
  };
  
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
                <WorkerCard key={worker.id} worker={worker} requests={requestsByWorker.get(worker.id) || []} onUpdateRequest={handleUpdateRequest} />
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
