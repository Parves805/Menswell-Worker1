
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
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc, increment } from 'firebase/firestore';
import type { Worker, Expense } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Wallet, PlusCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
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

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

function GiveExpenseToWorkerDialog({ open, onOpenChange, onExpenseGiven }: { open: boolean, onOpenChange: (open: boolean) => void, onExpenseGiven: () => void }) {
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

    try {
      // 1. Add to worker's advancePayments subcollection
      const workerAdvanceColRef = collection(firestore, 'workers', selectedWorkerId, 'advancePayments');
      await addDocumentNonBlocking(workerAdvanceColRef, {
        date: date.toISOString(),
        workerId: selectedWorkerId,
        amount: amount,
        deducted: false, // Assuming it's an advance to be deducted later
      });
      
      // 2. Add to the main expenses collection
      const expensesColRef = collection(firestore, 'expenses');
       await addDocumentNonBlocking(expensesColRef, {
            date: date.toISOString(),
            amount: amount,
            description: `Advance to ${worker.name}`,
            category: 'Advance Payment',
        });

      toast({
        title: 'টাকা প্রদান সফল হয়েছে',
        description: `${worker.name}-কে ${formatCurrency(amount)} প্রদান করা হয়েছে।`,
      });
      
      // Reset form and close dialog
      setSelectedWorkerId('');
      setAmount(0);
      setDate(new Date());
      onExpenseGiven();
      onOpenChange(false);

    } catch (error) {
      console.error("Error giving expense to worker:", error);
      toast({
        variant: 'destructive',
        title: 'ত্রুটি',
        description: 'কর্মীকে টাকা দেওয়ার সময় একটি সমস্যা হয়েছে।',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>কর্মীকে খরচ দিন</DialogTitle>
          <DialogDescription>একজন কর্মীকে সরাসরি খরচের টাকা প্রদান করুন।</DialogDescription>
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
              {isSubmitting ? 'প্রদান করা হচ্ছে...' : 'টাকা প্রদান করুন'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}


function AddExpenseDialog({ isOpen, onOpenChange, onExpenseAdded }: { isOpen: boolean, onOpenChange: (open: boolean) => void, onExpenseAdded: () => void }) {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState(0);
    const [category, setCategory] = useState('Other');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!date || !description || amount <= 0 || !firestore) {
            toast({ variant: 'destructive', title: 'ফর্ম অসম্পূর্ণ', description: 'অনুগ্রহ করে সকল ঘর পূরণ করুন।' });
            return;
        }
        setIsSubmitting(true);

        const newExpense = {
            date: date.toISOString(),
            description,
            amount,
            category,
        };

        try {
            await addDocumentNonBlocking(collection(firestore, 'expenses'), newExpense);
            toast({ title: 'খরচ যোগ হয়েছে', description: 'আপনার খরচ সফলভাবে যোগ করা হয়েছে।' });
            setDate(new Date());
            setDescription('');
            setAmount(0);
            setCategory('Other');
            onExpenseAdded();
            onOpenChange(false);
        } catch (error) {
            toast({ variant: 'destructive', title: 'ত্রুটি', description: 'খরচ যোগ করতে সমস্যা হয়েছে।' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>নতুন খরচ যোগ করুন</DialogTitle>
                    <DialogDescription>ব্যবসার জন্য করা যেকোনো খরচ এখানে রেকর্ড করুন।</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="date">তারিখ</Label>
                        <DatePicker value={date} onSelect={setDate} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">বিবরণ</Label>
                        <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g., অফিসের জন্য চা নাস্তা" required />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="amount">টাকার পরিমাণ</Label>
                        <Input id="amount" type="number" value={amount || ''} onChange={(e) => setAmount(Number(e.target.value))} required />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="category">ক্যাটাগরি</Label>
                        <Select onValueChange={setCategory} value={category}>
                            <SelectTrigger id="category">
                                <SelectValue placeholder="ক্যাটাগরি নির্বাচন করুন" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Accessories">একসেসোরিজ</SelectItem>
                                <SelectItem value="Utilities">ইউটিলিটি বিল</SelectItem>
                                <SelectItem value="Maintenance">মেরামত</SelectItem>
                                <SelectItem value="Other">অন্যান্য</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'জমা হচ্ছে...' : 'খরচ যোগ করুন'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}


export default function AdminExpensesPage() {
  const [isGiveExpenseDialogOpen, setIsGiveExpenseDialogOpen] = useState(false);
  const [isAddExpenseDialogOpen, setIsAddExpenseDialogOpen] = useState(false);
  const [key, setKey] = useState(0); 
  const firestore = useFirestore();

  const handleExpenseGiven = () => {
    setKey(prev => prev + 1); // Refetch expenses
  }
  
  const handleExpenseAdded = () => {
      setKey(prev => prev + 1);
  }

  const expensesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'expenses'), orderBy('date', 'desc')) : null),
    [firestore, key]
  );
  const { data: expenses, isLoading } = useCollection<Expense>(expensesQuery);

  const { monthlyTotal, grandTotal } = useMemo(() => {
    if (!expenses) return { monthlyTotal: 0, grandTotal: 0 };
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    let monthly = 0;
    let grand = 0;

    expenses.forEach(expense => {
        grand += expense.amount;
        if (new Date(expense.date) >= firstDayOfMonth) {
            monthly += expense.amount;
        }
    });

    return { monthlyTotal: monthly, grandTotal: grand };
  }, [expenses]);

  return (
    <div className='space-y-6'>
      <GiveExpenseToWorkerDialog open={isGiveExpenseDialogOpen} onOpenChange={setIsGiveExpenseDialogOpen} onExpenseGiven={handleExpenseGiven} />
      <AddExpenseDialog isOpen={isAddExpenseDialogOpen} onOpenChange={setIsAddExpenseDialogOpen} onExpenseAdded={handleExpenseAdded} />

       <Card className="w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet />
              খরচ এবং অগ্রিম
            </CardTitle>
            <CardDescription>
              এখান থেকে আপনি কোম্পানির সাধারণ খরচ এবং কর্মীদের প্রদত্ত খরচ পরিচালনা করতে পারবেন।
            </CardDescription>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-6 pt-6">
              <div className="flex flex-col items-center gap-4 text-center p-8 border-2 border-dashed rounded-lg">
                  <h3 className="font-semibold text-lg">অন্যান্য খরচ যোগ করুন</h3>
                  <p className="text-muted-foreground text-sm">
                    কোম্পানির সাধারণ খরচ, যেমন একসেসোরিজ ক্রয় বা ইউটিলিটি বিল, এখানে যোগ করুন।
                  </p>
                  <Button onClick={() => setIsAddExpenseDialogOpen(true)} variant="outline">
                      <PlusCircle className="mr-2 h-4 w-4" />
                      খরচ যোগ করুন
                  </Button>
              </div>
               <div className="flex flex-col items-center gap-4 text-center p-8 border-2 border-dashed rounded-lg">
                  <h3 className="font-semibold text-lg">কর্মীকে খরচ দিন</h3>
                  <p className="text-muted-foreground text-sm">
                    একজন কর্মীকে مباشرة খরচের টাকা প্রদান করতে এই বাটনটি ক্লিক করুন।
                  </p>
                  <Button onClick={() => setIsGiveExpenseDialogOpen(true)} className='shadow-lg'>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      কর্মীকে টাকা দিন
                  </Button>
              </div>
          </CardContent>
      </Card>
      <Card>
        <CardHeader>
            <CardTitle>খরচের তালিকা</CardTitle>
            <CardDescription>কোম্পানির সকল সাধারণ খরচের হিসাব।</CardDescription>
            <div className="grid grid-cols-2 gap-4 pt-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>চলতি মাসের মোট খরচ</CardDescription>
                        <CardTitle className="text-2xl text-primary">
                            {isLoading ? <Skeleton className="h-7 w-32" /> : formatCurrency(monthlyTotal)}
                        </CardTitle>
                    </CardHeader>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>সর্বমোট খরচ</CardDescription>
                        <CardTitle className="text-2xl">
                             {isLoading ? <Skeleton className="h-7 w-36" /> : formatCurrency(grandTotal)}
                        </CardTitle>
                    </CardHeader>
                </Card>
            </div>
        </CardHeader>
        <CardContent>
            <div className="rounded-md border">
                <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>তারিখ</TableHead>
                        <TableHead>বিবরণ</TableHead>
                        <TableHead>ক্যাটাগরি</TableHead>
                        <TableHead className="text-right">পরিমাণ</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading && Array.from({length: 3}).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                        </TableRow>
                    ))}
                    {!isLoading && expenses?.map(item => (
                        <TableRow key={item.id}>
                            <TableCell>{new Date(item.date).toLocaleDateString('bn-BD')}</TableCell>
                            <TableCell className="font-medium">{item.description}</TableCell>
                            <TableCell><Badge variant={item.category === 'Advance Payment' ? 'secondary' : 'outline'}>{item.category}</Badge></TableCell>
                            <TableCell className="text-right">{formatCurrency(item.amount)}</TableCell>
                        </TableRow>
                    ))}
                    {!isLoading && (!expenses || expenses.length === 0) && (
                        <TableRow>
                            <TableCell colSpan={4} className="h-24 text-center">
                            কোনো খরচ পাওয়া যায়নি।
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

    