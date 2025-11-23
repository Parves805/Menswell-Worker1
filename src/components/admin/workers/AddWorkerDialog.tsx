
'use client';

import React, { useState, useEffect } from 'react';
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
import type { Worker } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { doc, collection } from 'firebase/firestore';

interface AddWorkerDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onWorkerAdded: (worker: Worker) => void;
}

export function AddWorkerDialog({
  isOpen,
  onOpenChange,
  onWorkerAdded,
}: AddWorkerDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();

  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [department, setDepartment] = useState('');
  const [joinDate, setJoinDate] = useState<Date | undefined>(new Date());
  const [basicSalary, setBasicSalary] = useState(0);
  const [contact, setContact] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const resetForm = () => {
    setName('');
    setDesignation('');
    setDepartment('');
    setJoinDate(new Date());
    setBasicSalary(0);
    setContact('');
    setPhotoUrl('');
  };
  
  useEffect(() => {
    if (!isOpen) {
        resetForm();
    }
  }, [isOpen]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name || !designation || !department || !joinDate || !contact) {
      toast({
        variant: 'destructive',
        title: 'ফর্ম অসম্পূর্ণ',
        description: 'অনুগ্রহ করে সমস্ত প্রয়োজনীয় তথ্য পূরণ করুন।',
      });
      return;
    }
    if (!firestore) {
        toast({ variant: 'destructive', title: 'Firestore পাওয়া যায়নি' });
        return;
    }
    setIsSubmitting(true);

    const workersCol = collection(firestore, 'workers');
    const newWorkerRef = doc(workersCol);

    const newWorker: Worker = {
      id: newWorkerRef.id,
      name,
      designation,
      department,
      joinDate: joinDate.toISOString(),
      basicSalary,
      contact,
      photoUrl,
    };
    
    setDocumentNonBlocking(newWorkerRef, newWorker, {});
    
    toast({
        title: 'কর্মী যোগ হয়েছে',
        description: `${name} সফলভাবে যোগ করা হয়েছে।`,
    });

    onWorkerAdded(newWorker);
    onOpenChange(false);
    setIsSubmitting(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>নতুন কর্মী যোগ করুন</DialogTitle>
          <DialogDescription>
            একজন নতুন কর্মীর বিস্তারিত তথ্য যোগ করুন।
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="name">পুরো নাম</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="designation">পদবি</Label>
                <Input id="designation" value={designation} onChange={(e) => setDesignation(e.target.value)} required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="department">বিভাগ</Label>
                <Input id="department" value={department} onChange={(e) => setDepartment(e.target.value)} required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="joinDate">যোগদানের তারিখ</Label>
                <DatePicker value={joinDate} onSelect={setJoinDate} />
            </div>
             <div className="space-y-2">
                <Label htmlFor="basicSalary">মূল বেতন</Label>
                <Input id="basicSalary" type="number" value={basicSalary || ''} onChange={(e) => setBasicSalary(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="contact">যোগাযোগ নম্বর</Label>
                <Input id="contact" type="tel" value={contact} onChange={(e) => setContact(e.target.value)} required />
            </div>
          </div>
           <div className="space-y-2">
                <Label htmlFor="photoUrl">ছবির URL</Label>
                <Input id="photoUrl" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} />
            </div>

          <DialogFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'কর্মী যোগ করা হচ্ছে...' : 'কর্মী যোগ করুন'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
