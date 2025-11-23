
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ProductionEntryRequest, Category } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

// Mock data
const mockRequests: ProductionEntryRequest[] = [
    { id: 'pr1', workerId: 'w1', workerName: 'কর্মী ১', categoryId: 'c1', categoryName: 'টি-শার্ট', date: '2024-07-22T00:00:00Z', pieceCount: 100, rate: 10, total: 1000, status: 'pending', requestedAt: '2024-07-22T10:00:00Z' },
    { id: 'pr2', workerId: 'w2', workerName: 'কর্মী ২', categoryId: 'c2', categoryName: 'পোলো শার্ট', date: '2024-07-22T00:00:00Z', pieceCount: 80, rate: 12, total: 960, status: 'pending', requestedAt: '2024-07-22T11:00:00Z' },
    { id: 'pr3', workerId: 'w3', workerName: 'কর্মী ৩', categoryId: 'c1', categoryName: 'টি-শার্ট', date: '2024-07-21T00:00:00Z', pieceCount: 120, rate: 10, total: 1200, status: 'approved', requestedAt: '2024-07-21T09:00:00Z', processedAt: '2024-07-21T12:00:00Z' },
    { id: 'pr4', workerId: 'w4', workerName: 'কর্মী ৪', categoryId: 'c3', categoryName: 'শার্ট', date: '2024-07-20T00:00:00Z', pieceCount: 50, rate: 25, total: 1250, status: 'rejected', requestedAt: '2024-07-20T14:00:00Z', processedAt: '2024-07-20T16:00:00Z' },
];

function RequestsTable({
  requests,
  isLoading,
  onApprove,
  onReject,
  processingId,
}: {
  requests: ProductionEntryRequest[] | null;
  isLoading: boolean;
  onApprove: (request: ProductionEntryRequest) => void;
  onReject: (request: ProductionEntryRequest) => void;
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
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>কর্মী</TableHead>
            <TableHead>তারিখ</TableHead>
            <TableHead>ক্যাটাগরি</TableHead>
            <TableHead>স্ট্যাটাস</TableHead>
            <TableHead className="text-center">পিস</TableHead>
            <TableHead className="text-right">মোট টাকা</TableHead>
            <TableHead className="text-center">কার্যকলাপ</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton className="h-5 w-24" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-5 w-20" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-6 w-20" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-6 w-16" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-5 w-10 mx-auto" />
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="h-5 w-16 ml-auto" />
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex justify-center gap-2">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-8 w-8 rounded-full" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          {!isLoading && requests?.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="h-24 text-center">
                এই বিভাগে কোনো অনুরোধ পাওয়া যায়নি।
              </TableCell>
            </TableRow>
          )}
          {!isLoading &&
            requests?.map((request) => (
              <TableRow key={request.id}>
                <TableCell className="font-medium">
                  {request.workerName}
                </TableCell>
                <TableCell>
                  {new Date(request.date).toLocaleDateString('bn-BD')}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{request.categoryName}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(request.status)}>
                    {request.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  {request.pieceCount}
                </TableCell>
                <TableCell className="text-right">
                  {formatCurrency(request.total)}
                </TableCell>
                <TableCell className="text-center">
                  {request.status === 'pending' ? (
                    <div className="flex justify-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 text-green-600 hover:bg-green-50 hover:text-green-700 border-green-200 hover:border-green-300"
                        onClick={() => onApprove(request)}
                        disabled={processingId === request.id}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200 hover:border-red-300"
                        onClick={() => onReject(request)}
                        disabled={processingId === request.id}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    '-'
                  )}
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function ProductionRequestsPage() {
  const { toast } = useToast();
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] =
    useState<'pending' | 'approved' | 'rejected'>('pending');

  const [allRequests, setAllRequests] = useState<ProductionEntryRequest[]>(mockRequests);
  const isLoading = false;

  const filteredRequests = useMemo(() => {
    if (!allRequests) return null;
    return allRequests.filter(req => req.status === activeTab);
  }, [allRequests, activeTab]);

  const handleApprove = async (request: ProductionEntryRequest) => {
    setProcessingId(request.id);
    console.log("Approving", request.id);
    
    // Simulate API call
    setTimeout(() => {
        setAllRequests(prev => prev.map(r => r.id === request.id ? { ...r, status: 'approved' } : r));
        toast({
            title: 'অনুরোধ অনুমোদিত হয়েছে',
            description: `${request.workerName}-এর এন্ট্রি সফলভাবে যোগ করা হয়েছে।`,
        });
        setProcessingId(null);
    }, 500);
  };

  const handleReject = async (request: ProductionEntryRequest) => {
    setProcessingId(request.id);
    console.log("Rejecting", request.id);

    // Simulate API call
    setTimeout(() => {
        setAllRequests(prev => prev.map(r => r.id === request.id ? { ...r, status: 'rejected' } : r));
        toast({
            variant: 'destructive',
            title: 'অনুরোধ বাতিল করা হয়েছে',
            description: `${request.workerName}-এর এন্ট্রি বাতিল করা হয়েছে।`,
        });
        setProcessingId(null);
    }, 500);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>উৎপাদন এন্ট্রি অনুরোধ</CardTitle>
        <CardDescription>
          কর্মীদের পাঠানো কাজের অনুরোধগুলো অনুমোদন বা বাতিল করুন এবং ইতিহাস দেখুন।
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
            <RequestsTable
              requests={filteredRequests}
              isLoading={isLoading}
              onApprove={handleApprove}
              onReject={handleReject}
              processingId={processingId}
            />
          </TabsContent>
          <TabsContent value="approved">
            <RequestsTable
              requests={filteredRequests}
              isLoading={isLoading}
              onApprove={handleApprove}
              onReject={handleReject}
              processingId={processingId}
            />
          </TabsContent>
          <TabsContent value="rejected">
            <RequestsTable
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
