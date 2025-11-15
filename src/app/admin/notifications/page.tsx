
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Bell, Send } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from "@/hooks/use-toast";
import React, { useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { Worker, SentNotification } from '@/lib/types';
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";


export default function AdminNotificationsPage() {
    const { toast } = useToast();
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [target, setTarget] = useState('all');
    const [selectedWorker, setSelectedWorker] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const firestore = useFirestore();

    const workersQuery = useMemoFirebase(
      () => (firestore ? collection(firestore, 'workers') : null),
      [firestore]
    );
    const { data: workers, isLoading } = useCollection<Worker>(workersQuery);
    
    const sentNotificationsQuery = useMemoFirebase(
      () => (firestore ? query(collection(firestore, 'sentNotifications'), orderBy('createdAt', 'desc'), limit(10)) : null),
      [firestore]
    );
    const { data: sentNotifications, isLoading: isLoadingSent } = useCollection<SentNotification>(sentNotificationsQuery);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !message || !firestore) {
            toast({ variant: 'destructive', title: 'ফর্ম অসম্পূর্ণ', description: 'অনুগ্রহ করে একটি শিরোনাম এবং বার্তা লিখুন।' });
            return;
        }
        
        if (target === 'worker' && !selectedWorker) {
            toast({ variant: 'destructive', title: 'কর্মী নির্বাচন করুন', description: 'অনুগ্রহ করে একজন কর্মীকে নির্বাচন করুন।' });
            return;
        }

        setIsSubmitting(true);
        
        const now = new Date().toISOString();
        const notificationData = {
            title,
            message,
            createdAt: now,
            isRead: false,
            imageUrl: imageUrl || undefined,
        };

        try {
            // Also save to a central 'sentNotifications' collection
            const sentNotificationsCol = collection(firestore, 'sentNotifications');
            const sentNotificationData = { ...notificationData, target: target === 'all' ? 'সকল কর্মী' : workers?.find(w => w.id === selectedWorker)?.name || 'নির্দিষ্ট কর্মী' };
            await addDocumentNonBlocking(sentNotificationsCol, sentNotificationData);
            
            if (target === 'all') {
                if (!workers) {
                    throw new Error("কর্মী তালিকা পাওয়া যায়নি।");
                }
                const promises = workers.map(worker => {
                    const workerNotificationsCol = collection(firestore, 'workers', worker.id, 'notifications');
                    return addDocumentNonBlocking(workerNotificationsCol, { ...notificationData, workerId: worker.id });
                });
                await Promise.all(promises);
                toast({
                    title: "বিজ্ঞপ্তি পাঠানো হয়েছে",
                    description: "সকল কর্মীকে আপনার বিজ্ঞপ্তি সফলভাবে পাঠানো হয়েছে।",
                });
            } else {
                const workerNotificationsCol = collection(firestore, 'workers', selectedWorker, 'notifications');
                await addDocumentNonBlocking(workerNotificationsCol, { ...notificationData, workerId: selectedWorker });
                toast({
                    title: "বিজ্ঞপ্তি পাঠানো হয়েছে",
                    description: "আপনার বিজ্ঞপ্তি সফলভাবে পাঠানো হয়েছে।",
                });
            }
            // Reset form on success
            setTitle('');
            setMessage('');
            setSelectedWorker('');
            setImageUrl('');
        } catch (error) {
            console.error("Notification sending error:", error);
            toast({ variant: 'destructive', title: 'ত্রুটি', description: 'বিজ্ঞপ্তি পাঠানোর সময় সমস্যা হয়েছে।' });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="grid gap-6 md:grid-cols-1">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Send /> নতুন বিজ্ঞপ্তি পাঠান
                    </CardTitle>
                    <CardDescription>সকল বা নির্দিষ্ট কর্মীকে ছবিসহ বিজ্ঞপ্তি পাঠান।</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">শিরোনাম</Label>
                            <Input
                                id="title"
                                placeholder="বিজ্ঞপ্তির শিরোনাম"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="message">বার্তা</Label>
                            <Textarea
                                id="message"
                                placeholder="আপনার বিজ্ঞপ্তি এখানে লিখুন..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                rows={4}
                                required
                            />
                        </div>
                        
                         <div className="space-y-2">
                            <Label htmlFor="imageUrl">ছবির URL (ঐচ্ছিক)</Label>
                            <Input
                                id="imageUrl"
                                type="text"
                                placeholder="https://example.com/image.png"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="target">কাকে পাঠাবেন?</Label>
                                <Select value={target} onValueChange={setTarget}>
                                    <SelectTrigger id="target">
                                        <SelectValue placeholder="নির্বাচন করুন" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">সবাইকে</SelectItem>
                                        <SelectItem value="worker">নির্দিষ্ট কর্মী</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {target === 'worker' && (
                                <div className="space-y-2">
                                    <Label htmlFor="worker">কর্মী নির্বাচন করুন</Label>
                                     <Select value={selectedWorker} onValueChange={setSelectedWorker} required={target === 'worker'}>
                                        <SelectTrigger id="worker">
                                            <SelectValue placeholder="কর্মী নির্বাচন করুন" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {isLoading ? <SelectItem value="loading" disabled>লোড হচ্ছে...</SelectItem> : 
                                            workers?.map(worker => (
                                                <SelectItem key={worker.id} value={worker.id}>{worker.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>
                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                            {isSubmitting ? 'পাঠানো হচ্ছে...' : <><Send className="mr-2 h-4 w-4" /> বিজ্ঞপ্তি পাঠান</>}
                        </Button>
                    </form>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Bell /> পাঠানো বিজ্ঞপ্তি
                    </CardTitle>
                    <CardDescription>আপনার পাঠানো সাম্প্রতিক বিজ্ঞপ্তিগুলো।</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col gap-4">
                        {isLoadingSent && Array.from({length: 3}).map((_, i) => (
                             <div key={i} className="flex items-start gap-4 rounded-lg border p-4">
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-5 w-3/4" />
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-3 w-1/4" />
                                </div>
                            </div>
                        ))}
                        {!isLoadingSent && sentNotifications && sentNotifications.length > 0 ? (
                            sentNotifications.map(notif => (
                                 <div key={notif.id} className="flex items-start gap-4 rounded-lg border p-4">
                                    <div className="flex-1">
                                        <p className="font-medium">{notif.title}</p>
                                        <p className="text-sm text-muted-foreground">{notif.message}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {new Date(notif.createdAt).toLocaleDateString('bn-BD', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric',
                                                hour: 'numeric',
                                                minute: '2-digit',
                                            })}
                                            {' - '}
                                            <span className="font-semibold">{notif.target}</span>
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : !isLoadingSent && (
                            <p className="text-center text-muted-foreground py-10">কোনো বিজ্ঞপ্তি পাঠানো হয়নি।</p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
