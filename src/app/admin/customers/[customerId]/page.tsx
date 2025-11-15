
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
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy } from 'firebase/firestore';
import type { Customer, Sale, AppSettings } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, User, Phone, MapPin, Receipt, PlusCircle, Printer } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { AddSaleDialog } from '@/components/admin/AddSaleDialog';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { InvoiceTemplate } from '@/components/admin/InvoiceTemplate';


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
  const firestore = useFirestore();
  const router = useRouter();
  const [isSaleDialogOpen, setIsSaleDialogOpen] = useState(false);
  const [selectedSaleForInvoice, setSelectedSaleForInvoice] = useState<Sale | null>(null);
  const invoiceRef = useRef<HTMLDivElement>(null);
  
  const customerDocRef = useMemoFirebase(
    () => (firestore && customerId ? doc(firestore, 'customers', customerId) : null),
    [firestore, customerId]
  );
  const { data: customer, isLoading: isLoadingCustomer, error: customerError } = useDoc<Customer>(customerDocRef);
  
  const salesQuery = useMemoFirebase(
    () => (firestore && customerId ? query(collection(firestore, 'customers', customerId, 'sales'), orderBy('date', 'desc')) : null),
    [firestore, customerId]
  );
  const { data: sales, isLoading: isLoadingSales } = useCollection<Sale>(salesQuery);
  
  const settingsDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'global') : null, [firestore]);
  const { data: settings } = useDoc<AppSettings>(settingsDocRef);
  
  const handleSaleAdded = () => {
    // The useDoc and useCollection hooks will automatically update the data
  };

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

  if (isLoadingCustomer) {
    return (
        <div className="space-y-6">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-64 w-full" />
        </div>
    )
  }

  if (customerError || !customer) {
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

    {/* Hidden Invoice for PDF Generation */}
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
          <CardTitle>বিক্রির তালিকা</CardTitle>
          <CardDescription>এই কাস্টমারের কাছে করা সকল বিক্রির হিসাব।</CardDescription>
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
