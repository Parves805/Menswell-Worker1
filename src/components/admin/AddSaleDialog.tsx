
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/DatePicker';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, doc, increment } from 'firebase/firestore';
import { X, PlusCircle } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

interface SaleItem {
  description: string;
  quantity: number;
  price: number;
}

interface AddSaleDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  customerId: string;
  onSaleAdded: () => void;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};


export function AddSaleDialog({ isOpen, onOpenChange, customerId, onSaleAdded }: AddSaleDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const [date, setDate] = useState<Date | undefined>(new Date());
  const [items, setItems] = useState<SaleItem[]>([{ description: '', quantity: 0, price: 0 }]);
  const [amountPaid, setAmountPaid] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const totalAmount = useMemo(() => {
    return items.reduce((total, item) => total + (item.quantity * item.price), 0);
  }, [items]);

  const handleItemChange = (index: number, field: keyof SaleItem, value: string | number) => {
    const newItems = [...items];
    let processedValue: string | number;
     if (field === 'quantity' || field === 'price') {
      processedValue = value === '' ? 0 : parseFloat(value as string);
       if (isNaN(processedValue)) {
        processedValue = 0;
      }
    } else {
      processedValue = value;
    }
    newItems[index] = { ...newItems[index], [field]: processedValue as never };
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { description: '', quantity: 0, price: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
        const newItems = items.filter((_, i) => i !== index);
        setItems(newItems);
    }
  };

  const resetForm = () => {
    setDate(new Date());
    setItems([{ description: '', quantity: 0, price: 0 }]);
    setAmountPaid(0);
  };

  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!date || !customerId || !firestore || items.some(item => !item.description || item.quantity <= 0 || item.price <= 0)) {
      toast({
        variant: 'destructive',
        title: 'ফর্ম অসম্পূর্ণ',
        description: 'অনুগ্রহ করে তারিখ এবং সকল আইটেমের সঠিক তথ্য পূরণ করুন।',
      });
      return;
    }
    setIsSubmitting(true);

    const newSale = {
      date: date.toISOString(),
      customerId,
      items,
      totalAmount,
      amountPaid,
    };

    try {
        const salesColRef = collection(firestore, 'customers', customerId, 'sales');
        await addDocumentNonBlocking(salesColRef, newSale);

        const customerDocRef = doc(firestore, 'customers', customerId);
        updateDocumentNonBlocking(customerDocRef, {
            totalBilled: increment(totalAmount),
            totalPaid: increment(amountPaid)
        });

        toast({
            title: 'সেল যোগ হয়েছে',
            description: `বিক্রির হিসাব সফলভাবে যোগ করা হয়েছে।`,
        });
        
        onSaleAdded();
        onOpenChange(false);
    } catch (err) {
        toast({ variant: 'destructive', title: 'ত্রুটি', description: 'সেল যোগ করতে সমস্যা হয়েছে।' });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!isSubmitting) onOpenChange(open); }}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>নতুন সেল যোগ করুন</DialogTitle>
          <DialogDescription>
            এই কাস্টমারের জন্য একটি নতুন বিক্রির হিসাব যোগ করুন।
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
         <ScrollArea className="max-h-[60vh] p-1">
          <div className="space-y-4 p-4">
            <div className="space-y-2">
              <Label htmlFor="date">তারিখ</Label>
              <DatePicker value={date} onSelect={setDate} />
            </div>

            <p className="font-medium text-sm">বিক্রির আইটেম</p>
            <div className="space-y-3 rounded-md border p-4">
              {items.map((item, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
                  <div className="md:col-span-2 space-y-1">
                    <Label htmlFor={`desc-${index}`} className="text-xs">বিবরণ</Label>
                    <Input id={`desc-${index}`} value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} placeholder="আইটেমের নাম" required />
                  </div>
                   <div className="space-y-1">
                    <Label htmlFor={`qty-${index}`} className="text-xs">পরিমাণ</Label>
                    <Input id={`qty-${index}`} type="number" value={item.quantity || ''} onChange={e => handleItemChange(index, 'quantity', e.target.value)} placeholder="0" required />
                  </div>
                   <div className="flex items-end gap-1">
                     <div className="flex-grow space-y-1">
                        <Label htmlFor={`price-${index}`} className="text-xs">দর (প্রতি পিস)</Label>
                        <Input id={`price-${index}`} type="number" value={item.price || ''} onChange={e => handleItemChange(index, 'price', e.target.value)} placeholder="0.00" required />
                     </div>
                     <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-destructive" onClick={() => removeItem(index)} disabled={items.length === 1}>
                        <X className="h-4 w-4" />
                     </Button>
                   </div>
                </div>
              ))}
               <Button type="button" variant="outline" size="sm" onClick={addItem}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    আইটেম যোগ করুন
                </Button>
            </div>

             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
               <div className="space-y-2">
                  <Label htmlFor="amountPaid">কত টাকা পরিশোধ করা হয়েছে?</Label>
                  <Input id="amountPaid" type="number" value={amountPaid || ''} onChange={e => setAmountPaid(Number(e.target.value))} placeholder="0"/>
                </div>
                <div className="p-4 bg-muted rounded-md text-center">
                    <p className="text-sm text-muted-foreground">এই সেলের মোট বিল</p>
                    <p className="text-2xl font-bold text-primary">{formatCurrency(totalAmount)}</p>
                </div>
             </div>
          </div>
          </ScrollArea>
          <DialogFooter className="pt-4 pr-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'সেল যোগ করা হচ্ছে...' : 'সেল যোগ করুন'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
