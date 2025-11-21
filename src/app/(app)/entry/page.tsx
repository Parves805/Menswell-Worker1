
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/DatePicker';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState, useEffect } from 'react';
import type { Category } from '@/lib/types';

// Mock Data
const mockCategories: Category[] = [
    { id: 'c1', name: 'টি-শার্ট', rate: 10 },
    { id: 'c2', name: 'পোলো শার্ট', rate: 12 },
    { id: 'c3', name: 'শার্ট', rate: 25 },
    { id: 'c4', name: 'প্যান্ট', rate: 30 },
];

export default function EntryPage() {
  const { toast } = useToast();
  const [pieces, setPieces] = useState(0);
  const [rate, setRate] = useState(0);
  const [total, setTotal] = useState(0);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [date, setDate] = useState<Date|undefined>(new Date());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = mockCategories;
  const isLoadingCategories = false;

  useEffect(() => {
    const calculatedTotal = pieces * rate;
    setTotal(calculatedTotal);
  }, [pieces, rate]);
  
  useEffect(() => {
    if (selectedCategoryId) {
        const category = categories?.find(c => c.id === selectedCategoryId);
        if (category) {
            setRate(category.rate);
        }
    } else {
        setRate(0);
    }
  }, [selectedCategoryId, categories]);


  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!date || !selectedCategoryId || pieces <= 0) {
      toast({
        variant: 'destructive',
        title: 'ফর্ম অসম্পূর্ণ',
        description: 'অনুগ্রহ করে তারিখ, ক্যাটাগরি এবং পিসের সংখ্যা পূরণ করুন।',
      });
      return;
    }
    setIsSubmitting(true);

    const category = categories?.find(c => c.id === selectedCategoryId);
    if (!category) {
        toast({ variant: 'destructive', title: 'ক্যাটাগরি পাওয়া যায়নি', description: 'অনুগ্রহ করে একটি সঠিক ক্যাটাগরি নির্বাচন করুন।' });
        setIsSubmitting(false);
        return;
    }

    console.log({
      date: date.toISOString(),
      categoryId: selectedCategoryId,
      categoryName: category.name,
      pieceCount: pieces,
      rate,
      total,
      status: 'pending',
      requestedAt: new Date().toISOString(),
    });

    setTimeout(() => {
        toast({
          title: 'অনুরোধ সফল হয়েছে',
          description: `আপনার এন্ট্রির অনুরোধ সফলভাবে পাঠানো হয়েছে।`,
        });
        // Reset form
        setSelectedCategoryId('');
        setPieces(0);
        setDate(new Date());
        setIsSubmitting(false);
    }, 1000);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

  return (
    <div className="flex justify-center items-start pt-8">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>দৈনিক কাজের এন্ট্রি</CardTitle>
          <CardDescription>
            আপনার দৈনন্দিন কাজের হিসাব জমা দিন। অ্যাডমিন অনুমোদন করলে এটি চূড়ান্ত হবে।
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="date">তারিখ</Label>
              <DatePicker name="date" value={date} onSelect={setDate} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="piece-count">পিস</Label>
                <Input
                  id="piece-count"
                  name="piece-count"
                  type="number"
                  placeholder="e.g., 120"
                  required
                  value={pieces || ''}
                  onChange={(e) => setPieces(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">ক্যাটাগরি</Label>
                <Select name="category" required onValueChange={setSelectedCategoryId} value={selectedCategoryId}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="ক্যাটাগরি নির্বাচন করুন" />
                  </SelectTrigger>
                  <SelectContent>
                    {isLoadingCategories ? (
                        <SelectItem value="loading" disabled>লোড হচ্ছে...</SelectItem>
                    ) : (
                        categories?.map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                            </SelectItem>
                        ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rate">দর (প্রতি পিস)</Label>
                <Input
                  id="rate"
                  name="rate"
                  type="number"
                  step="0.01"
                  placeholder="e.g., 5.5"
                  required
                  value={rate || ''}
                  onChange={(e) => setRate(Number(e.target.value))}
                  readOnly={!!selectedCategoryId}
                  className={selectedCategoryId ? 'bg-muted' : ''}
                />
              </div>
              <div className="space-y-2">
                <Label>মোট টাকা</Label>
                <Input
                  id="total"
                  name="total"
                  type="text"
                  value={formatCurrency(total)}
                  readOnly
                  className="font-bold bg-muted"
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'অনুরোধ পাঠানো হচ্ছে...' : 'অনুরোধ পাঠান'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
