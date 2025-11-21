
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Scissors } from 'lucide-react';
import { TakaIcon } from '@/components/icons';
import Link from 'next/link';
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { RecentProductionTable } from '@/components/RecentProductionTable';
import React from 'react';
import { SliderImage } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

// Mock data
const mockWorkerData = {
    name: "কর্মচারী",
};

const mockSliderImages: SliderImage[] = [
    { id: '1', title: 'নতুন গ্রীষ্মকালীন সংগ্রহ', description: 'আরামদায়ক এবং স্টাইলিশ পোশাক', imageUrl: 'https://picsum.photos/seed/summer-collection/1200/500', link: '#', createdAt: new Date().toISOString() },
    { id: '2', title: 'বিশেষ ছাড়!', description: 'নির্বাচিত পোশাকে ৩০% পর্যন্ত ছাড়', imageUrl: 'https://picsum.photos/seed/special-offer/1200/500', link: '#', createdAt: new Date().toISOString() },
    { id: '3', title: 'উৎসবের আমেজ', description: 'ঈদের জন্য আমাদের নতুন ডিজাইন দেখুন', imageUrl: 'https://picsum.photos/seed/eid-collection/1200/500', link: '#', createdAt: new Date().toISOString() },
]

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function DashboardPage() {
  const isLoadingWorker = false;
  const workerData = mockWorkerData;

  const isLoadingAllEntries = false;
  const isLoadingAdvances = false;
  const sliderImages = mockSliderImages;
  const isLoadingSlider = false;
  
  const netEarnings = 15500;
  const monthlyProduction = 1250;
  const monthlyAdvance = 3000;


  return (
    <div className="flex flex-col gap-6">
      
      <Card className="w-full bg-primary text-primary-foreground border-none">
        <CardHeader>
          <CardTitle>
            স্বাগতম,{' '}
            {isLoadingWorker ? (
              <Skeleton className="inline-block h-8 w-32 bg-white/20" />
            ) : (
              <span>{workerData?.name ?? 'কর্মী'}!</span>
            )}
          </CardTitle>
          <CardDescription className="text-primary-foreground/80">
            আপনার কাজের সারসংক্ষেপ নিচে দেওয়া হলো।
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm">মোট আয়</p>
              {isLoadingAllEntries || isLoadingAdvances ? <Skeleton className="h-9 w-36 mt-1 bg-white/20" /> : (
                <p className={cn(
                    "text-3xl font-bold",
                    netEarnings < 0 && "text-destructive"
                )}>
                    {formatCurrency(netEarnings)}
                </p>
              )}
            </div>
            <Link href="/entry">
              <Button variant="secondary">নতুন এন্ট্রি করুন</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
      
       <Carousel
        opts={{
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent>
          {isLoadingSlider && (
             <CarouselItem>
              <Skeleton className="aspect-[16/7] w-full" />
            </CarouselItem>
          )}
          {!isLoadingSlider && sliderImages?.map((image) => (
            <CarouselItem key={image.id}>
               <Link href={image.link || '#'} target="_blank" rel="noopener noreferrer">
              <Card className="overflow-hidden border-none relative group">
                <CardContent className="p-0">
                  <div className="relative aspect-[16/7] w-full">
                    <Image
                      src={image.imageUrl}
                      alt={image.title || image.description || 'স্লাইডার ইমেজ'}
                      fill
                      className="object-cover"
                    />
                     <div className="absolute inset-0 flex flex-col justify-end p-6 bg-gradient-to-t from-black/60 to-transparent">
                        <h3 className="text-xl font-bold text-white [text-shadow:0_2px_4px_rgba(0,0,0,0.5)]">{image.title}</h3>
                        <p className="text-sm text-white/90 [text-shadow:0_1px_3px_rgba(0,0,0,0.5)]">{image.description}</p>
                     </div>
                  </div>
                </CardContent>
              </Card>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-black/30 hover:bg-black/50 border-none" />
        <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-black/30 hover-bg-black/50 border-none" />
      </Carousel>

      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/all-entries" className="transform transition-transform duration-200 hover:scale-105 group">
          <Card className="transition-colors group-hover:border-primary">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">চলতি মাসের সেলাই</CardTitle>
              <Scissors className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoadingAllEntries ? <Skeleton className="h-7 w-20" /> : (
                  <div className="text-2xl font-bold">{monthlyProduction.toLocaleString('bn-BD')} পিস</div>
              )}
               <p className="text-xs text-muted-foreground">এই মাসে মোট কাজ</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/advances" className="transform transition-transform duration-200 hover:scale-105 group">
          <Card className="transition-colors group-hover:border-primary">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">চলতি মাসের অগ্রিম</CardTitle>
              <TakaIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
               {isLoadingAdvances ? <Skeleton className="h-7 w-28" /> : (
                  <div className="text-2xl font-bold text-destructive">
                  {formatCurrency(monthlyAdvance)}
                  </div>
               )}
              <p className="text-xs text-muted-foreground">এই মাসে মোট অগ্রিম</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <RecentProductionTable />
    </div>
  );
}
