
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import React, { useEffect, useState } from 'react';
import { GithubPicker } from 'react-color';
import { useDoc, useFirestore, useMemoFirebase, setDocumentNonBlocking } from "@/firebase";
import { doc } from 'firebase/firestore';
import { Skeleton } from "@/components/ui/skeleton";
import type { AppSettings } from "@/lib/types";
import { HSLToHex, hexToHSL } from '@/lib/utils';
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
    const { toast } = useToast();
    const firestore = useFirestore();

    const settingsDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'global') : null, [firestore]);
    const { data: settings, isLoading } = useDoc<AppSettings>(settingsDocRef);

    const [companyName, setCompanyName] = useState('');
    const [companyAddress, setCompanyAddress] = useState('');
    const [companyPhone, setCompanyPhone] = useState('');
    const [companyEmail, setCompanyEmail] = useState('');
    const [logoUrl, setLogoUrl] = useState('');
    const [adminLogoUrl, setAdminLogoUrl] = useState('');
    const [themeColor, setThemeColor] = useState('#16A34A'); // Hex color

    useEffect(() => {
        if (settings) {
            setCompanyName(settings.companyName || '');
            setCompanyAddress(settings.companyAddress || '');
            setCompanyPhone(settings.companyPhone || '');
            setCompanyEmail(settings.companyEmail || '');
            setLogoUrl(settings.logoUrl || '');
            setAdminLogoUrl(settings.adminLogoUrl || '');
            if (settings.themeColor) {
                const hex = HSLToHex(settings.themeColor.h, settings.themeColor.s, settings.themeColor.l);
                setThemeColor(hex);
            }
        }
    }, [settings]);

    const handleSaveSettings = () => {
        if (!firestore) {
            toast({ variant: "destructive", title: "ত্রুটি", description: "ডাটাবেস সংযোগ পাওয়া যায়নি।" });
            return;
        }

        const newSettings: AppSettings = {
            companyName,
            companyAddress,
            companyPhone,
            companyEmail,
            logoUrl,
            adminLogoUrl,
            themeColor: hexToHSL(themeColor),
        };

        setDocumentNonBlocking(doc(firestore, 'settings', 'global'), newSettings, { merge: true });

        // Apply theme color immediately for visual feedback
        const primaryHSL = `${newSettings.themeColor.h} ${newSettings.themeColor.s}% ${newSettings.themeColor.l}%`;
        document.documentElement.style.setProperty('--primary', primaryHSL);
        
        toast({
            title: "সেটিংস সংরক্ষিত হয়েছে",
            description: "আপনার পরিবর্তনগুলো সফলভাবে সংরক্ষণ করা হয়েছে।",
        });
    }

    if (isLoading) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Settings /> সাধারণ সেটিংস
                    </CardTitle>
                    <CardDescription>
                        অ্যাপ্লিকেশনের সাধারণ তথ্য এবং ব্র্যান্ডিং পরিবর্তন করুন।
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                     <div className="space-y-4">
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="h-20 w-64" />
                    </div>
                    <Skeleton className="h-10 w-32" />
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="grid gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Settings /> সাধারণ সেটিংস
                    </CardTitle>
                    <CardDescription>
                        অ্যাপ্লিকেশনের সাধারণ তথ্য এবং ব্র্যান্ডিং পরিবর্তন করুন।
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="companyName">কোম্পানির নাম</Label>
                        <Input 
                            id="companyName" 
                            value={companyName}
                            placeholder="e.g., গার্মেন্টফ্লো"
                            onChange={(e) => setCompanyName(e.target.value)} 
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="companyAddress">কোম্পানির ঠিকানা</Label>
                        <Input 
                            id="companyAddress" 
                            value={companyAddress}
                            placeholder="e.g., ১২৩, প্রধান সড়ক, ঢাকা-১২১৬"
                            onChange={(e) => setCompanyAddress(e.target.value)} 
                        />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="companyPhone">কোম্পানির ফোন নম্বর</Label>
                            <Input 
                                id="companyPhone" 
                                value={companyPhone}
                                placeholder="e.g., +8801234567890"
                                onChange={(e) => setCompanyPhone(e.target.value)} 
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="companyEmail">কোম্পানির ইমেইল</Label>
                            <Input 
                                id="companyEmail" 
                                type="email"
                                value={companyEmail}
                                placeholder="e.g., contact@example.com"
                                onChange={(e) => setCompanyEmail(e.target.value)} 
                            />
                        </div>
                    </div>
                    <Separator />
                    <div className="space-y-2">
                        <Label htmlFor="logoUrl">ইউজার প্যানেল লোগো URL</Label>
                        <Input 
                            id="logoUrl" 
                            placeholder="আপনার লোগোর ছবির লিঙ্ক দিন"
                            value={logoUrl}
                            onChange={(e) => setLogoUrl(e.target.value)}
                        />
                         <p className="text-sm text-muted-foreground">ব্যবহারকারী মোবাইল অ্যাপে এই লোগোটি দেখাবে।</p>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="adminLogoUrl">অ্যাডমিন প্যানেল লোগো URL</Label>
                        <Input 
                            id="adminLogoUrl" 
                            placeholder="অ্যাডমিন প্যানেলের জন্য লোগোর লিঙ্ক"
                            value={adminLogoUrl}
                            onChange={(e) => setAdminLogoUrl(e.target.value)}
                        />
                        <p className="text-sm text-muted-foreground">অ্যাডমিন প্যানেলে এই লোগোটি দেখাবে। খালি রাখলে ইউজার প্যানেলের লোগো ব্যবহৃত হবে।</p>
                    </div>
                    
                    <Separator />

                    <div className="space-y-4">
                        <Label>ব্যবহারকারী প্যানেলের থিম রঙ</Label>
                         <GithubPicker
                            color={themeColor}
                            onChangeComplete={(color) => setThemeColor(color.hex)}
                            colors={['#16A34A', '#2563EB', '#D97706', '#DC2626', '#6D28D9', '#DB2777', '#000000']}
                         />
                         <p className="text-sm text-muted-foreground">এই রঙটি ব্যবহারকারী প্যানেলের প্রধান রঙ হিসেবে ব্যবহৃত হবে।</p>
                    </div>

                    <Button onClick={handleSaveSettings}>সংরক্ষণ করুন</Button>
                </CardContent>
            </Card>
        </div>
    );
}
