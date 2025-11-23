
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
import type { Customer, Sale, AppSettings } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, User, Phone, MapPin, Receipt, PlusCircle, Printer, Download, Calendar as CalendarIcon } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { AddSaleDialog } from '@/components/admin/AddSaleDialog';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { InvoiceTemplate } from '@/components/admin/InvoiceTemplate';
import { DateRange } from 'react-day-picker';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { bn } from 'date-fns/locale';

// Mock data
const mockCustomers: Customer[] = Array.from({ length: 3 }, (_, i) => ({
    id: `c${i+1}`,
    name: `কাস্টমার ${i+1}`,
    contact: `0180000000${i+1}`,
    address: `Address ${i+1}`,
    totalBilled: (i+1) * 50000,
    totalPaid: (i+1) * 45000,
}));

const mockSales: Sale[] = [
    { id: 's1', customerId: 'c1', date: '2024-07-20T00:00:00Z', items: [{ description: 'টি-শার্ট', quantity: 100, price: 150 }], totalAmount: 15000, amountPaid: 10000 },
    { id: 's2', customerId: 'c1', date: '2024-06-15T00:00:00Z', items: [{ description: 'পোলো শার্ট', quantity: 50, price: 200 }], totalAmount: 10000, amountPaid: 10000 },
    { id: 's3', customerId: 'c2', date: '2024-07-18T00:00:00Z', items: [{ description: 'শার্ট', quantity: 80, price: 300 }], totalAmount: 24000, amountPaid: 20000 },
];

const mockSettings: AppSettings = {
    companyName: 'মেনসওয়েল',
    companyAddress: '১২৩, প্রধান সড়ক, ঢাকা-১২১৬',
    companyPhone: '+880123456789',
    companyEmail: 'contact@menswell.com',
};

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function CustomerDetailPage() {
  const params = useParams();
  const customerId = params.customerId as string;
  const router = useRouter();
  const [isSaleDialogOpen, setIsSaleDialogOpen] = useState(false);
  const [selectedSaleForInvoice, setSelectedSaleForInvoice] = useState<Sale | null>(null);
  const invoiceRef = useRef<HTMLDivElement>(null);
  const allSalesRef = useRef<HTMLDivElement>(null);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  const [customer, setCustomer] = useState<Customer | undefined>(mockCustomers.find(c => c.id === customerId));
  const [sales, setSales] = useState<Sale[]>(mockSales.filter(s => s.customerId === customerId));
  const [isLoadingCustomer, setIsLoadingCustomer] = useState(false);
  const [isLoadingSales, setIsLoadingSales] = useState(false);

  const settings = mockSettings;
  
  const handleSaleAdded = (newSale: Sale) => {
    setSales(prev => [newSale, ...prev]);
    if (customer) {
        setCustomer(prev => prev ? ({
            ...prev,
            totalBilled: prev.totalBilled + newSale.totalAmount,
            totalPaid: prev.totalPaid + newSale.amountPaid,
        }) : undefined);
    }
  };

  const filteredSalesForPdf = useMemo(() => {
    if (!sales) return [];
    if (!dateRange || !dateRange.from) {
        return sales;
    }
    const fromDate = dateRange.from;
    const toDate = dateRange.to || new Date(); // If no end date, use today
    toDate.setHours(23, 59, 59, 999); // Include the whole end day

    return sales.filter(sale => {
        const saleDate = new Date(sale.date);
        return saleDate >= fromDate && saleDate <= toDate;
    });
  }, [sales, dateRange]);


  const handleDownloadInvoice = async (sale: Sale) => {
    setSelectedSaleForInvoice(sale);
    
    // We need to wait for the state to update and the invoice component to render
    setTimeout(async () => {
        const element = invoiceRef.current;
        if (!element) {
            console.error("Invoice element not found");
            return;
        }

        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            backgroundColor: '#ffffff',
        });
        
        const data = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
        const imgX = (pdfWidth - imgWidth * ratio) / 2;
        
        pdf.addImage(data, 'PNG', imgX, 10, imgWidth * ratio, imgHeight * ratio);
        pdf.save(`Invoice-${sale.id.slice(0,6)}.pdf`);
        setSelectedSaleForInvoice(null); // Clean up after download
    }, 100);
  }

  const handleDownloadAllSales = async () => {
    const element = allSalesRef.current;
    if (!element) return;
    
    const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
    });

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
    pdf.save(`${customer?.name}-সকল-বিক্রয়ের-তালিকা.pdf`);
  };

  const totalFilteredBilled = useMemo(() => filteredSalesForPdf.reduce((acc, sale) => acc + sale.totalAmount, 0), [filteredSalesForPdf]);
  const totalFilteredPaid = useMemo(() => filteredSalesForPdf.reduce((acc, sale) => acc + sale.amountPaid, 0), [filteredSalesForPdf]);


  if (isLoadingCustomer) {
    return (
        <div className="space-y-6">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-64 w-full" />
        </div>
    )
  }

  if (!customer) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>ত্রুটি</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-destructive">এই কাস্টমারের তথ্য খুঁজে পাওয়া যায়নি।</p>
                <Button onClick={() => router.back()} className="mt-4">ফিরে যান</Button>
            </CardContent>
        </Card>
    )
  }

  const balance = customer.totalBilled - customer.totalPaid;

  return (
    <>
    <AddSaleDialog 
        isOpen={isSaleDialogOpen} 
        onOpenChange={setIsSaleDialogOpen} 
        customerId={customerId} 
        onSaleAdded={handleSaleAdded} 
    />

    {/* Hidden Invoice for single PDF Generation */}
    <div className="absolute left-[-9999px] top-0 opacity-100 z-[-100]">
        <div ref={invoiceRef} className="w-[800px] bg-white">
            {selectedSaleForInvoice && customer && (
                <InvoiceTemplate 
                    sale={selectedSaleForInvoice}
                    customer={customer}
                    settings={settings}
                />
            )}
        </div>
    </div>
    
    {/* Hidden All Sales Report for PDF Generation */}
     <div className="absolute left-[-9999px] top-0 opacity-100 z-[-100]">
        <div ref={allSalesRef} className="w-[800px] bg-white p-10">
           <div className='text-center mb-8'>
                <h1 className='text-2xl font-bold'>{settings?.companyName || 'GarmentFlow'}</h1>
                <p className='text-sm'>{settings?.companyAddress}</p>
                <h2 className='text-xl font-bold mt-4'>সকল বিক্রয়ের তালিকা</h2>
                <p className='text-sm font-semibold'>কাস্টমার: {customer.name}</p>
                 {dateRange?.from ? (
                    <p className='text-sm'>রিপোর্টের সময়কাল: {format(dateRange.from, "d MMM, yyyy", { locale: bn })} - {format(dateRange.to || new Date(), "d MMM, yyyy", { locale: bn })}</p>
                ) : (
                    <p className='text-sm'>রিপোর্টের তারিখ: {new Date().toLocaleDateString('bn-BD')}</p>
                )}
            </div>
            <Table>
                <TableHeader>
                    <TableRow className='bg-muted'>
                        <TableHead>তারিখ</TableHead>
                        <TableHead className="text-right">মোট বিল</TableHead>
                        <TableHead className="text-right">পরিশোধ</TableHead>
                        <TableHead className="text-right">বকেয়া</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredSalesForPdf?.map(sale => (
                        <TableRow key={sale.id}>
                            <TableCell>{new Date(sale.date).toLocaleDateString('bn-BD')}</TableCell>
                            <TableCell className="text-right">{formatCurrency(sale.totalAmount)}</TableCell>
                            <TableCell className="text-right">{formatCurrency(sale.amountPaid)}</TableCell>
                            <TableCell className="text-right">{formatCurrency(sale.totalAmount - sale.amountPaid)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <div className="flex justify-end mt-6">
                <div className="w-full max-w-xs space-y-2">
                    <div className="flex justify-between font-medium">
                        <span>সর্বমোট বিল:</span>
                        <span>{formatCurrency(totalFilteredBilled)}</span>
                    </div>
                     <div className="flex justify-between font-medium">
                        <span>সর্বমোট পরিশোধ:</span>
                        <span className='text-green-600'>{formatCurrency(totalFilteredPaid)}</span>
                    </div>
                     <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2">
                        <span>চূড়ান্ত বকেয়া:</span>
                        <span className='text-destructive'>{formatCurrency(totalFilteredBilled - totalFilteredPaid)}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>


    <div className="space-y-6">
        <div>
            <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                সকল কাস্টমার
            </Button>
            <Card>
                <CardHeader className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div>
                        <CardTitle className="text-3xl font-bold flex items-center gap-3">
                            <User className="h-8 w-8 text-primary" />
                            {customer.name}
                        </CardTitle>
                        <div className="mt-2 flex flex-col sm:flex-row sm:flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4" />
                                <span>{customer.contact}</span>
                            </div>
                             <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                <span>{customer.address}</span>
                            </div>
                        </div>
                    </div>
                     <Button onClick={() => setIsSaleDialogOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        নতুন সেল যোগ করুন
                    </Button>
                </CardHeader>
            </Card>
        </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">মোট বিল</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(customer.totalBilled)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">মোট পরিশোধ</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(customer.totalPaid)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">বর্তমান বকেয়া</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{formatCurrency(balance)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
            <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
                <div>
                    <CardTitle>বিক্রির তালিকা</CardTitle>
                    <CardDescription>এই কাস্টমারের কাছে করা সকল বিক্রির হিসাব।</CardDescription>
                </div>
                <div className='flex items-center gap-2'>
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            id="date"
                            variant={"outline"}
                            className={cn(
                            "w-[260px] justify-start text-left font-normal",
                            !dateRange && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {dateRange?.from ? (
                            dateRange.to ? (
                                <>
                                {format(dateRange.from, "LLL dd, y", { locale: bn })} -{' '}
                                {format(dateRange.to, "LLL dd, y", { locale: bn })}
                                </>
                            ) : (
                                format(dateRange.from, "LLL dd, y", { locale: bn })
                            )
                            ) : (
                            <span>একটি তারিখ পরিসর বাছুন</span>
                            )}
                        </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="end">
                        <Calendar
                            initialFocus
                            mode="range"
                            defaultMonth={dateRange?.from}
                            selected={dateRange}
                            onSelect={setDateRange}
                            numberOfMonths={2}
                            locale={bn}
                        />
                        </PopoverContent>
                    </Popover>
                    <Button onClick={handleDownloadAllSales}>
                        <Download className="mr-2 h-4 w-4" />
                        সব ডাউনলোড করুন
                    </Button>
                </div>
            </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>তারিখ</TableHead>
                  <TableHead>আইটেম</TableHead>
                  <TableHead className="text-right">মোট বিল</TableHead>
                  <TableHead className="text-right">পরিশোধ</TableHead>
                  <TableHead className="text-center">ইনভয়েস</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingSales && (
                    <TableRow><TableCell colSpan={5}><Skeleton className="h-20 w-full" /></TableCell></TableRow>
                )}
                {!isLoadingSales && sales?.map(sale => (
                  <TableRow key={sale.id}>
                    <TableCell>{new Date(sale.date).toLocaleDateString('bn-BD')}</TableCell>
                    <TableCell>
                        <ul className="list-disc pl-5 text-sm">
                           {sale.items.map((item, index) => (
                                <li key={index}>
                                    {item.description} ({item.quantity.toLocaleString('bn-BD')} পিস) - {formatCurrency(item.price)} প্রতি পিস
                                </li>
                           ))}
                        </ul>
                    </TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(sale.totalAmount)}</TableCell>
                    <TableCell className="text-right text-green-600">{formatCurrency(sale.amountPaid)}</TableCell>
                    <TableCell className="text-center">
                        <Button variant="outline" size="sm" onClick={() => handleDownloadInvoice(sale)}>
                            <Printer className="mr-2 h-4 w-4" />
                            প্রিন্ট
                        </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!isLoadingSales && sales?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      এই কাস্টমারের জন্য কোনো বিক্রির হিসাব পাওয়া যায়নি।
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
