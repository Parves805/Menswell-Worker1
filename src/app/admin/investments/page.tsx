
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
import type { Investment, AppSettings } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, PlusCircle, Download } from 'lucide-react';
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
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

function AddInvestmentDialog({ isOpen, onOpenChange, onInvestmentAdded }: { isOpen: boolean, onOpenChange: (open: boolean) => void, onInvestmentAdded: () => void }) {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState(0);
    const [category, setCategory] = useState('Investment');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!date || !description || amount <= 0 || !firestore) {
            toast({ variant: 'destructive', title: 'ফর্ম অসম্পূর্ণ', description: 'অনুগ্রহ করে সকল ঘর পূরণ করুন।' });
            return;
        }
        setIsSubmitting(true);

        const newInvestment = {
            date: date.toISOString(),
            description,
            amount,
            category,
        };

        try {
            await addDocumentNonBlocking(collection(firestore, 'investments'), newInvestment);
            toast({ title: 'এন্ট্রি সফল হয়েছে', description: 'আপনার খরচ/বিনিয়োগ সফলভাবে যোগ করা হয়েছে।' });
            setDate(new Date());
            setDescription('');
            setAmount(0);
            setCategory('Investment');
            onInvestmentAdded();
            onOpenChange(false);
        } catch (error) {
            toast({ variant: 'destructive', title: 'ত্রুটি', description: 'এন্ট্রি যোগ করতে সমস্যা হয়েছে।' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>নতুন খরচ বা বিনিয়োগ যোগ করুন</DialogTitle>
                    <DialogDescription>ব্যবসার জন্য করা যেকোনো খরচ বা বিনিয়োগ এখানে রেকর্ড করুন।</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="date">তারিখ</Label>
                        <DatePicker value={date} onSelect={setDate} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">বিবরণ</Label>
                        <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g., নতুন সেলাই মেশিন ক্রয়" required />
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
                                <SelectItem value="Investment">বিনিয়োগ</SelectItem>
                                <SelectItem value="Accessories">একসেসোরিজ</SelectItem>
                                <SelectItem value="Utilities">ইউটিলিটি বিল</SelectItem>
                                <SelectItem value="Other">অন্যান্য</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'জমা হচ্ছে...' : 'জমা দিন'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function InvestmentsPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [key, setKey] = useState(0);
  const printRef = useRef<HTMLDivElement>(null);

  const settingsDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'global') : null, [firestore]);
  const { data: settings } = useDoc<AppSettings>(settingsDocRef);
  const companyName = settings?.companyName || '';
  const companyAddress = settings?.companyAddress || '১২৩, প্রধান সড়ক, ঢাকা-১২১৬';

  const investmentsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'investments'), orderBy('date', 'desc')) : null),
    [firestore, key]
  );
  const { data: investments, isLoading } = useCollection<Investment>(investmentsQuery);

  const handleInvestmentAdded = () => {
    setKey(prev => prev + 1);
  };
  
  const totalInvestments = useMemo(() => {
    return investments?.reduce((total, item) => total + item.amount, 0) || 0;
  }, [investments]);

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
    pdf.save('বিনিয়োগ-ও-খরচের-হিসাব.pdf');
  };

  return (
    <>
      <AddInvestmentDialog isOpen={isDialogOpen} onOpenChange={setIsDialogOpen} onInvestmentAdded={handleInvestmentAdded} />
      
      <div ref={printRef} className="p-4 bg-white absolute left-0 top-0 opacity-0 -z-50">
            <div className='text-center mb-4'>
                <h1 className='text-2xl font-bold'>{companyName}</h1>
                <p className='text-sm'>{companyAddress}</p>
                <h2 className='text-xl font-bold mt-2'>বিনিয়োগ এবং খরচের বিস্তারিত হিসাব</h2>
                <p className='text-sm'>রিপোর্টের তারিখ: {new Date().toLocaleDateString('bn-BD')}</p>
            </div>
            
            <Table>
                <TableHeader>
                    <TableRow className='bg-primary text-primary-foreground'>
                        <TableHead className='text-primary-foreground'>তারিখ</TableHead>
                        <TableHead className='text-primary-foreground'>বিবরণ</TableHead>
                        <TableHead className='text-primary-foreground'>ক্যাটাগরি</TableHead>
                        <TableHead className="text-right text-primary-foreground">পরিমাণ</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {investments?.map(item => (
                        <TableRow key={item.id}>
                            <TableCell>{new Date(item.date).toLocaleDateString('bn-BD')}</TableCell>
                            <TableCell>{item.description}</TableCell>
                            <TableCell>{item.category}</TableCell>
                            <TableCell className="text-right">{formatCurrency(item.amount)}</TableCell>
                        </TableRow>
                    ))}
                    <TableRow className='font-bold bg-muted'>
                        <TableCell colSpan={3}>সর্বমোট</TableCell>
                        <TableCell className="text-right text-primary">{formatCurrency(totalInvestments)}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
       </div>

      <div className='space-y-6'>
        <Card>
          <CardHeader className="flex-row justify-between items-center">
              <div>
                  <CardTitle className="flex items-center gap-2">
                      <TrendingUp />
                      বিনিয়োগ এবং খরচ
                  </CardTitle>
                  <CardDescription>
                      আপনার সকল ব্যবসায়িক বিনিয়োগ এবং খরচের হিসাব দেখুন।
                  </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setIsDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    নতুন এন্ট্রি
                </Button>
                 <Button onClick={handleDownloadPdf} variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    ডাউনলোড করুন
                </Button>
              </div>
          </CardHeader>
           <CardContent>
                <Card className="mb-6">
                    <CardHeader className="pb-2">
                    <CardDescription>সর্বমোট খরচ/বিনিয়োগ</CardDescription>
                    <CardTitle className="text-3xl text-primary">
                        {isLoading ? <Skeleton className="h-8 w-40" /> : formatCurrency(totalInvestments)}
                    </CardTitle>
                    </CardHeader>
                </Card>
           </CardContent>
        </Card>
        <Card>
            <CardContent className="pt-6">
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
                    {isLoading && Array.from({length: 5}).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                             <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                        </TableRow>
                    ))}
                    {!isLoading && investments?.map(item => (
                        <TableRow key={item.id}>
                            <TableCell className="font-medium">{new Date(item.date).toLocaleDateString('bn-BD')}</TableCell>
                            <TableCell>{item.description}</TableCell>
                            <TableCell>
                                <Badge variant="outline">{item.category}</Badge>
                            </TableCell>
                            <TableCell className="text-right">{formatCurrency(item.amount)}</TableCell>
                        </TableRow>
                    ))}
                    {!isLoading && (!investments || investments.length === 0) && (
                        <TableRow>
                            <TableCell colSpan={4} className="h-24 text-center">
                            কোনো খরচ বা বিনিয়োগ পাওয়া যায়নি।
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
                </Table>
            </div>
            </CardContent>
        </Card>
      </div>
    </>
  );
}
