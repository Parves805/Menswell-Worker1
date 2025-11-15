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

export default function SettingsPage() {
    const { toast } = useToast();
    const firestore = useFirestore();

    const settingsDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'global') : null, [firestore]);
    const { data: settings, isLoading } = useDoc<AppSettings>(settingsDocRef);

    const [companyName, setCompanyName] = useState('');
    const [logoUrl, setLogoUrl] = useState('');
    const [themeColor, setThemeColor] = useState('#16A34A'); // Hex color

    useEffect(() => {
        if (settings) {
            setCompanyName(settings.companyName || '');
            setLogoUrl(settings.logoUrl || '');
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
            logoUrl,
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
                        <Label htmlFor="companyName">কোম্পানির নাম (ঐচ্ছিক)</Label>
                        <Input 
                            id="companyName" 
                            value={companyName}
                            placeholder="গার্মেন্টফ্লো"
                            onChange={(e) => setCompanyName(e.target.value)} 
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="logoUrl">লোগো URL</Label>
                        <Input 
                            id="logoUrl" 
                            placeholder="আপনার লোগোর ছবির লিঙ্ক দিন"
                            value={logoUrl}
                            onChange={(e) => setLogoUrl(e.target.value)}
                        />
                    </div>
                    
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
