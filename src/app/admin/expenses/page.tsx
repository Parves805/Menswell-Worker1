
'use client';

import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking, useUser } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import type { Worker } from '@/lib/types';
import { Wallet, PlusCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/DatePicker';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


function RequestAdvanceDialog({ open, onOpenChange, onRequesAdded }: { open: boolean, onOpenChange: (open: boolean) => void, onRequesAdded: () => void }) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [amount, setAmount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const workersQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'workers') : null),
    [firestore]
  );
  const { data: workers, isLoading: isLoadingWorkers } = useCollection<Worker>(workersQuery);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !selectedWorkerId || amount <= 0 || !firestore) {
      toast({
        variant: 'destructive',
        title: 'ফর্ম অসম্পূর্ণ',
        description: 'অনুগ্রহ করে কর্মী, তারিখ এবং টাকার পরিমাণ পূরণ করুন।',
      });
      return;
    }
    setIsSubmitting(true);
    
    const worker = workers?.find(w => w.id === selectedWorkerId);
    if (!worker) {
        toast({ variant: 'destructive', title: 'কর্মী পাওয়া যায়নি' });
        setIsSubmitting(false);
        return;
    }

    const newRequest = {
      date: date.toISOString(),
      workerId: worker.id,
      workerName: worker.name,
      amount: amount,
      status: 'pending',
      requestedAt: new Date().toISOString(),
    };

    try {
      await addDocumentNonBlocking(collection(firestore, 'advancePaymentRequests'), newRequest);
      toast({
        title: 'অনুরোধ পাঠানো হয়েছে',
        description: `${worker.name}-এর জন্য অগ্রিম টাকার অনুরোধ সফলভাবে পাঠানো হয়েছে।`,
      });
      // Reset form and close dialog
      setSelectedWorkerId('');
      setAmount(0);
      setDate(new Date());
      onRequesAdded();
      onOpenChange(false);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'ত্রুটি',
        description: 'টাকার অনুরোধ পাঠানোর সময় একটি সমস্যা হয়েছে।',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>কর্মীর জন্য অগ্রিম এন্ট্রি</DialogTitle>
          <DialogDescription>একজন কর্মীর জন্য অগ্রিম টাকার অনুরোধ তৈরি করুন।</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="worker">কর্মী</Label>
            <Select onValueChange={setSelectedWorkerId} value={selectedWorkerId} required>
                <SelectTrigger id="worker">
                    <SelectValue placeholder="কর্মী নির্বাচন করুন" />
                </SelectTrigger>
                <SelectContent>
                    {isLoadingWorkers ? (
                        <SelectItem value="loading" disabled>লোড হচ্ছে...</SelectItem>
                    ) : (
                        workers?.map(w => (
                            <SelectItem key={w.id} value={w.id}>
                                {w.name}
                            </SelectItem>
                        ))
                    )}
                </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">তারিখ</Label>
            <DatePicker value={date} onSelect={setDate} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">পরিমাণ</Label>
            <Input id="amount" type="number" value={amount || ''} onChange={(e) => setAmount(Number(e.target.value))} required />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'পাঠানো হচ্ছে...' : 'অনুরোধ পাঠান'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminRequestAdvancePage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [key, setKey] = useState(0); 

  const handleRequestAdded = () => {
    setKey(prev => prev + 1);
  }

  return (
    <div className='space-y-6'>
      <RequestAdvanceDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} onRequesAdded={handleRequestAdded} />

       <Card className="w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet />
              কর্মীর জন্য অগ্রিম এন্ট্রি
            </CardTitle>
            <CardDescription>
              এখান থেকে আপনি যেকোনো কর্মীর জন্য অগ্রিম টাকার অনুরোধ তৈরি করতে পারবেন। এই অনুরোধগুলো "অ্যাডভান্স অনুরোধ" পৃষ্ঠায় অনুমোদনের জন্য দেখা যাবে।
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
              <div className="flex flex-col items-center gap-4 text-center p-8 border-2 border-dashed rounded-lg">
                  
                  <p className="text-muted-foreground max-w-prose">
                  একজন কর্মীর পক্ষ থেকে অগ্রিম টাকার অনুরোধ তৈরি করতে নিচের বাটনে ক্লিক করুন।
                  </p>
                  <Button onClick={() => setIsDialogOpen(true)} className='shadow-lg'>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      অগ্রিম এন্ট্রি করুন
                  </Button>
              </div>
          </CardContent>
      </Card>
    </div>
  );
}
