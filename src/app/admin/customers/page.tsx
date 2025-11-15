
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
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Customer } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Briefcase, UserPlus } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

function AddCustomerDialog({ isOpen, onOpenChange, onCustomerAdded }: { isOpen: boolean, onOpenChange: (open: boolean) => void, onCustomerAdded: () => void }) {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [address, setAddress] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !contact || !address || !firestore) {
            toast({ variant: 'destructive', title: 'ফর্ম অসম্পূর্ণ', description: 'অনুগ্রহ করে সকল ঘর পূরণ করুন।' });
            return;
        }
        setIsSubmitting(true);

        const newCustomer = {
            name,
            contact,
            address,
            totalBilled: 0,
            totalPaid: 0,
        };

        try {
            await addDocumentNonBlocking(collection(firestore, 'customers'), newCustomer);
            toast({ title: 'কাস্টমার যোগ হয়েছে', description: `${name} সফলভাবে যোগ করা হয়েছে।` });
            setName('');
            setContact('');
            setAddress('');
            onCustomerAdded();
            onOpenChange(false);
        } catch (error) {
            toast({ variant: 'destructive', title: 'ত্রুটি', description: 'কাস্টমার যোগ করতে সমস্যা হয়েছে।' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>নতুন কাস্টমার যোগ করুন</DialogTitle>
                    <DialogDescription>
                        একটি নতুন কাস্টমারের তথ্য যোগ করুন।
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">কাস্টমারের নাম</Label>
                        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="contact">যোগাযোগ</Label>
                        <Input id="contact" value={contact} onChange={(e) => setContact(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="address">ঠিকানা</Label>
                        <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} required />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'যোগ করা হচ্ছে...' : 'কাস্টমার যোগ করুন'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function CustomersPage() {
  const firestore = useFirestore();
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [key, setKey] = useState(0);

  const customersQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'customers'), orderBy('name', 'asc')) : null),
    [firestore, key]
  );
  const { data: customers, isLoading } = useCollection<Customer>(customersQuery);
  
  const handleCustomerAdded = () => {
    setKey(prev => prev + 1);
  };

  const handleRowClick = (customerId: string) => {
    router.push(`/admin/customers/${customerId}`);
  };

  return (
    <div className='space-y-6'>
       <AddCustomerDialog isOpen={isDialogOpen} onOpenChange={setIsDialogOpen} onCustomerAdded={handleCustomerAdded} />
      <Card>
        <CardHeader className="flex-row justify-between items-center">
            <div>
                <CardTitle className="flex items-center gap-2">
                    <Briefcase />
                    কাস্টমার ম্যানেজমেন্ট
                </CardTitle>
                <CardDescription>
                    আপনার সকল কাস্টমারের তালিকা এবং তাদের বকেয়ার হিসাব দেখুন।
                </CardDescription>
            </div>
             <Button onClick={() => setIsDialogOpen(true)}>
                <UserPlus className="mr-2 h-4 w-4" />
                নতুন কাস্টমার যোগ করুন
            </Button>
        </CardHeader>
        <CardContent>
            <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>কাস্টমারের নাম</TableHead>
                  <TableHead>যোগাযোগ</TableHead>
                  <TableHead className="text-right">মোট বিল</TableHead>
                  <TableHead className="text-right">মোট পরিশোধ</TableHead>
                  <TableHead className="text-right">বকেয়া</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && Array.from({length: 5}).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                    </TableRow>
                ))}
                {!isLoading && customers?.map(customer => {
                    const balance = customer.totalBilled - customer.totalPaid;
                    return (
                    <TableRow key={customer.id} onClick={() => handleRowClick(customer.id)} className="cursor-pointer">
                        <TableCell className="font-medium flex items-center gap-3">
                             <Avatar className="h-9 w-9">
                                <AvatarImage src={`https://picsum.photos/seed/${customer.id}/40/40`} alt={customer.name} />
                                <AvatarFallback>{customer.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span>{customer.name}</span>
                        </TableCell>
                        <TableCell>{customer.contact}</TableCell>
                        <TableCell className="text-right">{formatCurrency(customer.totalBilled)}</TableCell>
                        <TableCell className="text-right text-green-600">{formatCurrency(customer.totalPaid)}</TableCell>
                        <TableCell className="text-right font-semibold text-destructive">{formatCurrency(balance)}</TableCell>
                    </TableRow>
                )})}
                {!isLoading && (!customers || customers.length === 0) && (
                     <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                        কোনো কাস্টমার পাওয়া যায়নি।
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
