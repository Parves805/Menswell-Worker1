
'use client';

import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Customer } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Briefcase, UserPlus, Phone, MapPin, Receipt, TrendingUp, TrendingDown } from 'lucide-react';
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

function CustomerCard({ customer }: { customer: Customer }) {
    const router = useRouter();
    const balance = customer.totalBilled - customer.totalPaid;

    const handleCardClick = () => {
        router.push(`/admin/customers/${customer.id}`);
    };

    return (
        <Card onClick={handleCardClick} className="flex flex-col cursor-pointer transition-all hover:shadow-lg hover:border-primary">
            <CardHeader className="flex flex-row items-center gap-4 p-4">
                <Avatar className="h-12 w-12 border">
                    <AvatarImage src={`https://picsum.photos/seed/${customer.id}/64/64`} alt={customer.name} />
                    <AvatarFallback>{customer.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                    <h3 className="font-semibold text-lg">{customer.name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Phone className="h-3 w-3" /> {customer.contact}
                    </p>
                </div>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-3">
                 <div className="flex justify-between items-center bg-muted p-2 rounded-md">
                    <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><TrendingUp className="h-4 w-4 text-sky-600"/>মোট বিল</span>
                    <span className="font-bold text-sm">{formatCurrency(customer.totalBilled)}</span>
                </div>
                <div className="flex justify-between items-center bg-muted p-2 rounded-md">
                    <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><TrendingDown className="h-4 w-4 text-green-600"/>মোট পরিশোধ</span>
                    <span className="font-bold text-sm text-green-600">{formatCurrency(customer.totalPaid)}</span>
                </div>
                 <div className="flex justify-between items-center bg-primary/10 p-2 rounded-md">
                    <span className="text-xs font-medium text-primary flex items-center gap-1.5"><Receipt className="h-4 w-4"/>বর্তমান বকেয়া</span>
                    <span className="font-bold text-sm text-primary">{formatCurrency(balance)}</span>
                </div>
            </CardContent>
        </Card>
    );
}

export default function CustomersPage() {
  const firestore = useFirestore();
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
      </Card>
      
        {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({length: 4}).map((_, i) => (
                     <Card key={i}>
                        <CardHeader className="flex flex-row items-center gap-4 p-4">
                            <Skeleton className="h-12 w-12 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-5 w-32" />
                                <Skeleton className="h-4 w-24" />
                            </div>
                        </CardHeader>
                        <CardContent className="p-4 pt-0 space-y-2">
                             <Skeleton className="h-10 w-full" />
                             <Skeleton className="h-10 w-full" />
                             <Skeleton className="h-10 w-full" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        ) : customers && customers.length > 0 ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {customers.map(customer => (
                    <CustomerCard key={customer.id} customer={customer} />
                ))}
            </div>
        ) : (
             <Card>
                <CardContent className="h-48 flex flex-col items-center justify-center text-center">
                    <Briefcase className="h-12 w-12 text-muted-foreground mb-4"/>
                    <h3 className="text-lg font-semibold">কোনো কাস্টমার পাওয়া যায়নি</h3>
                    <p className="text-sm text-muted-foreground">নতুন কাস্টমার যোগ করতে উপরের বাটনে ক্লিক করুন।</p>
                </CardContent>
            </Card>
        )}
    </div>
  );
}
