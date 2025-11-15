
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
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking, useUser, useDoc } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import type { Expense, AppSettings } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Wallet2, PlusCircle, Download, Calendar as CalendarIcon } from 'lucide-react';
import { TakaIcon } from '@/components/icons';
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
import Link from 'next/link';
import { DateRange } from 'react-day-picker';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { bn } from 'date-fns/locale';


const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function ExpensesPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [key, setKey] = useState(0); // To force re-fetch
  const printRef = useRef<HTMLDivElement>(null);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();


  const settingsDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'global') : null, [firestore]);
  const { data: settings } = useDoc<AppSettings>(settingsDocRef);
  const companyName = settings?.companyName || '';
  const companyAddress = settings?.companyAddress || '১২৩, প্রধান সড়ক, ঢাকা-১২১৬';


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
    <div className="">
      <div ref={printRef} className="p-4 bg-white absolute left-0 top-0 opacity-0 -z-50">
            <div className='text-center mb-2'>
                <h1 className='text-2xl font-bold'>{companyName}</h1>
                <p className='text-sm'>{companyAddress}</p>
                <h2 className='text-xl font-bold mt-2'>খরচের বিস্তারিত হিসাব</h2>
                <p className='text-sm'>কর্মী: {user?.displayName}</p>
                <p className='text-sm'>রিপোর্টের তারিখ: {new Date().toLocaleDateString('bn-BD')}</p>
            </div>
            
            <Table>
                <TableHeader>
                    <TableRow className='bg-primary text-primary-foreground'>
                        <TableHead className='text-primary-foreground'>তারিখ</TableHead>
                        <TableHead className="text-right text-primary-foreground">পরিমাণ</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {allExpenses?.map(expense => (
                        <TableRow key={expense.id}>
                            <TableCell>{new Date(expense.date).toLocaleDateString('bn-BD')}</TableCell>
                            <TableCell className="text-right">{formatCurrency(expense.amount)}</TableCell>
                        </TableRow>
                    ))}
                    <TableRow className='font-bold bg-muted'>
                        <TableCell>সর্বমোট</TableCell>
                        <TableCell className="text-right text-primary">{formatCurrency(grandTotal)}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
       </div>

       <Card className="w-full bg-primary text-primary-foreground border-none">
          <CardContent className="pt-6">
              <div className="flex flex-col items-center gap-4 text-center">
                  <h1 className="text-2xl font-bold flex items-center gap-2"><Wallet2 /> খরচের বিবরণ</h1>
                  <p className="text-primary-foreground/80 max-w-prose">
                  আপনার খরচের হিসাব দেখুন ও অনুরোধ করুন।
                  </p>
                  <div className='flex gap-2'>
                    <Button asChild variant="secondary" className='shadow-lg'>
                        <Link href="/request-advance">
                            <TakaIcon className="mr-2 h-4 w-4" />
                            টাকার অনুরোধ
                        </Link>
                    </Button>
                    <Button onClick={handleDownloadPdf} variant="secondary" className='shadow-lg'>
                        <Download className="mr-2 h-4 w-4" />
                        PDF ডাউনলোড
                    </Button>
                </div>
              </div>
          </CardContent>
      </Card>

      <Card className="mt-6">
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
                          <TableHead className="text-right">পরিমাণ</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {isLoading && Array.from({length: 5}).map((_, i) => (
                          <TableRow key={i}>
                              <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                              <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                          </TableRow>
                      ))}
                      {!isLoading && allExpenses && allExpenses.length > 0 ? (
                      allExpenses.map((expense) => (
                          <TableRow key={expense.id}>
                              <TableCell className="font-medium">{new Date(expense.date).toLocaleDateString('bn-BD')}</TableCell>
                              <TableCell className="text-right">{formatCurrency(expense.amount)}</TableCell>
                          </TableRow>
                      ))
                      ) : (
                      !isLoading && (
                          <TableRow>
                              <TableCell colSpan={2} className="h-24 text-center">
                              কোনো খরচের রেকর্ড পাওয়া যায়নি।
                              </TableCell>
                          </TableRow>
                      )
                      )}
                        {!isLoading && allExpenses && (
                             <TableRow className='font-bold bg-muted'>
                                <TableCell>সর্বমোট</TableCell>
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

    

    
