
'use client';

import React, { useState, useMemo, useRef } from 'react';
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
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking, useUser } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Expense, Worker } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Wallet2, PlusCircle, Download } from 'lucide-react';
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
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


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

function AddExpenseDialog({ open, onOpenChange, onExpenseAdded }: { open: boolean, onOpenChange: (open: boolean) => void, onExpenseAdded: () => void }) {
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

    const newExpense = {
      date: date.toISOString(),
      description: `Payment to ${worker.name}`,
      category: 'Worker Payment',
      amount,
      workerId: worker.id,
      workerName: worker.name,
    };

    try {
      await addDocumentNonBlocking(collection(firestore, 'expenses'), newExpense);
      toast({
        title: 'খরচ যোগ হয়েছে',
        description: `${worker.name}-কে দেওয়া পেমেন্ট সফলভাবে যোগ করা হয়েছে।`,
      });
      // Reset form and close dialog
      setSelectedWorkerId('');
      setAmount(0);
      setDate(new Date());
      onExpenseAdded();
      onOpenChange(false);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'ত্রুটি',
        description: 'খরচ যোগ করার সময় একটি সমস্যা হয়েছে।',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>কর্মীকে পেমেন্ট করুন</DialogTitle>
          <DialogDescription>একজন কর্মীকে বিল বা বেতন পরিশোধ করুন।</DialogDescription>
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
              {isSubmitting ? 'জমা হচ্ছে...' : 'খরচ যোগ করুন'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ExpensesPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [key, setKey] = useState(0); // To force re-fetch
  const printRef = useRef<HTMLDivElement>(null);

  const firstDayOfMonth = useMemo(() => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }, []);

  const expensesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'expenses'),
      orderBy('date', 'desc')
    );
  }, [firestore, key]);

  const { data: allExpenses, isLoading } = useCollection<Expense>(expensesQuery);
  
  const monthlyTotal = useMemo(() => {
    if (!allExpenses) return 0;
    const currentMonthExpenses = allExpenses.filter(
        expense => new Date(expense.date) >= firstDayOfMonth
    );
    return currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  }, [allExpenses, firstDayOfMonth]);
  
  const grandTotal = useMemo(() => {
    if (!allExpenses) return 0;
    return allExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  }, [allExpenses]);


  const handleExpenseAdded = () => {
    setKey(prev => prev + 1);
  }

  const handleDownloadPdf = async () => {
    const element = printRef.current;
    if (!element) return;
    
    element.style.position = 'absolute';
    element.style.left = '-9999px';
    element.style.opacity = '1';
    element.style.width = '800px';


    const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false, 
    });

    element.style.position = 'absolute';
    element.style.left = '0';
    element.style.opacity = '0';
    element.style.width = 'auto';


    const data = canvas.toDataURL('image/png');

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const imgX = (pdfWidth - imgWidth * ratio) / 2;
    const imgY = 10;

    pdf.addImage(data, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
    pdf.save('খরচের-হিসাব.pdf');
  };

  return (
    <div className='space-y-6'>
      <div ref={printRef} className="p-4 bg-white absolute left-0 top-0 opacity-0 -z-50">
            <div className='text-center mb-2'>
                <h1 className='text-2xl font-bold'>গার্মেন্টফ্লো</h1>
                <p className='text-sm'>১২৩, প্রধান সড়ক, ঢাকা-১২১৬</p>
                <h2 className='text-xl font-bold mt-2'>খরচের বিস্তারিত হিসাব</h2>
                <p className='text-sm'>রিপোর্টার: {user?.displayName}</p>
                <p className='text-sm'>রিপোর্টের তারিখ: {new Date().toLocaleDateString('bn-BD')}</p>
            </div>
            
            <Table>
                <TableHeader>
                    <TableRow className='bg-primary text-primary-foreground'>
                        <TableHead className='text-primary-foreground'>তারিখ</TableHead>
                        <TableHead className='text-primary-foreground'>কর্মী</TableHead>
                        <TableHead className='text-primary-foreground'>বিবরণ</TableHead>
                        <TableHead className="text-right text-primary-foreground">পরিমাণ</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {allExpenses?.map(expense => (
                        <TableRow key={expense.id}>
                            <TableCell>{new Date(expense.date).toLocaleDateString('bn-BD')}</TableCell>
                            <TableCell>{expense.workerName || 'সাধারণ'}</TableCell>
                            <TableCell>{expense.description}</TableCell>
                            <TableCell className="text-right">{formatCurrency(expense.amount)}</TableCell>
                        </TableRow>
                    ))}
                    <TableRow className='font-bold bg-muted'>
                        <TableCell colSpan={3}>সর্বমোট</TableCell>
                        <TableCell className="text-right text-primary">{formatCurrency(grandTotal)}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
       </div>
      <AddExpenseDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} onExpenseAdded={handleExpenseAdded} />

       <Card className="w-full bg-primary text-primary-foreground border-none">
          <CardContent className="pt-6">
              <div className="flex flex-col items-center gap-4 text-center">
                  <h1 className="text-2xl font-bold flex items-center gap-2"><Wallet2 /> কর্মীদের পেমেন্ট ও খরচ</h1>
                  <p className="text-primary-foreground/80 max-w-prose">
                  কর্মীদের পেমেন্ট এবং অন্যান্য কোম্পানির খরচ পরিচালনা করুন।
                  </p>
                  <div className='flex gap-2'>
                    <Button onClick={() => setIsDialogOpen(true)} variant="secondary" className='shadow-lg'>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        নতুন খরচ
                    </Button>
                    <Button onClick={handleDownloadPdf} variant="secondary" className='shadow-lg'>
                        <Download className="mr-2 h-4 w-4" />
                        PDF ডাউনলোড
                    </Button>
                </div>
              </div>
          </CardContent>
      </Card>

      <Card>
          <CardContent className='pt-6'>
              <Card className="mb-6">
                <CardHeader className="pb-2">
                  <CardDescription>চলতি মাসের মোট খরচ</CardDescription>
                  <CardTitle className="text-3xl text-primary">
                    {isLoading ? <Skeleton className="h-8 w-40" /> : formatCurrency(monthlyTotal)}
                  </CardTitle>
                </CardHeader>
              </Card>

              <div className="rounded-md border">
                  <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead>তারিখ</TableHead>
                          <TableHead>কর্মী</TableHead>
                          <TableHead>বিবরণ</TableHead>
                          <TableHead className="text-right">পরিমাণ</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {isLoading && Array.from({length: 5}).map((_, i) => (
                          <TableRow key={i}>
                              <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                              <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                              <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                              <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                          </TableRow>
                      ))}
                      {!isLoading && allExpenses && allExpenses.length > 0 ? (
                      allExpenses.map((expense) => (
                          <TableRow key={expense.id}>
                              <TableCell className="font-medium">{new Date(expense.date).toLocaleDateString('bn-BD')}</TableCell>
                              <TableCell>{expense.workerName || 'সাধারণ খরচ'}</TableCell>
                              <TableCell>{expense.description}</TableCell>
                              <TableCell className="text-right">{formatCurrency(expense.amount)}</TableCell>
                          </TableRow>
                      ))
                      ) : (
                      !isLoading && (
                          <TableRow>
                              <TableCell colSpan={4} className="h-24 text-center">
                              কোনো খরচের রেকর্ড পাওয়া যায়নি।
                              </TableCell>
                          </TableRow>
                      )
                      )}
                        {!isLoading && allExpenses && (
                             <TableRow className='font-bold bg-muted'>
                                <TableCell colSpan={3}>সর্বমোট</TableCell>
                                <TableCell className="text-right text-primary">{formatCurrency(grandTotal)}</TableCell>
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
