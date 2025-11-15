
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser, useFirestore, useAuth, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { Eye, EyeOff } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useState, useEffect, ChangeEvent } from 'react';
import { useToast } from '@/hooks/use-toast';
import { updateProfile } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import type { Worker } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProfilePage() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const workerDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'workers', user.uid);
  }, [firestore, user]);

  const { data: workerData, isLoading: isLoadingWorker } = useDoc<Worker>(workerDocRef);
  
  useEffect(() => {
    if(workerData) {
        setName(workerData.name || '');
        setPhone(workerData.contact || user?.phoneNumber || '');
        setPhotoUrl(workerData.photo || user?.photoURL || '');
    } else if (user) {
        setName(user.displayName || '');
        setPhone(user.phoneNumber || '');
        setPhotoUrl(user.photoURL || '');
    }
  }, [workerData, user]);


  if (!user || isLoadingWorker) {
    return <p>লোড হচ্ছে...</p>;
  }

  const handleSaveChanges = async () => {
    if (!user || !auth) return;
    setIsSaving(true);
    try {
        // Update Firebase Auth profile
        await updateProfile(user, { displayName: name, photoURL: photoUrl });

        // Update Firestore document
        if (workerDocRef) {
            updateDocumentNonBlocking(workerDocRef, { name, contact: phone, photo: photoUrl });
        }
        
        toast({
            title: 'প্রোফাইল আপডেট হয়েছে',
            description: 'আপনার তথ্য সফলভাবে সংরক্ষণ করা হয়েছে।',
        });

    } catch (error) {
        console.error("Error updating profile:", error);
        toast({
            variant: "destructive",
            title: "আপডেট ব্যর্থ হয়েছে",
            description: "প্রোফাইল আপডেট করার সময় একটি সমস্যা হয়েছে।"
        });
    } finally {
        setIsSaving(false);
    }
  }
  
  const currentUserPhoto = photoUrl || 'https://picsum.photos/seed/99/200/200';

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>আমার প্রোফাইল</CardTitle>
          <CardDescription>
            আপনার ব্যক্তিগত তথ্য দেখুন এবং সম্পাদনা করুন।
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-4">
             <Avatar className="h-24 w-24 border">
                <AvatarImage
                  src={currentUserPhoto}
                  alt="ব্যবহারকারীর ছবি"
                  key={currentUserPhoto}
                />
                <AvatarFallback>
                  {name?.charAt(0) ?? user.email?.charAt(0)}
                </AvatarFallback>
              </Avatar>
            <div className="text-center sm:text-left">
              {isLoadingWorker ? (
                <>
                  <Skeleton className="h-8 w-40 mb-2" />
                  <Skeleton className="h-5 w-24" />
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold">{workerData?.name ?? ''}</h2>
                  <p className="text-muted-foreground">{workerData?.designation ?? 'সুইং অপারেটর'}</p>
                </>
              )}
            </div>
          </div>
          
          <Separator />

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">পুরো নাম</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">ইমেইল</Label>
                <Input
                  id="email"
                  type="email"
                  defaultValue={user.email ?? 'worker@example.com'}
                  disabled
                />
              </div>
               <div className="space-y-2">
                <Label htmlFor="phone">মোবাইল নম্বর</Label>
                <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
               <div className="space-y-2">
                <Label htmlFor="department">বিভাগ</Label>
                <Input id="department" defaultValue={workerData?.department ?? "সুইং"} disabled />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="photoUrl">প্রোফাইল ছবির URL</Label>
                <Input id="photoUrl" type="url" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://example.com/photo.jpg" />
              </div>
            </div>
            <Button onClick={handleSaveChanges} disabled={isSaving}>
                {isSaving ? 'সংরক্ষণ করা হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}
            </Button>
          </div>
        </CardContent>
      </Card>
      
       <Card>
        <CardHeader>
          <CardTitle>নিরাপত্তা</CardTitle>
          <CardDescription>আপনার পাসওয়ার্ড পরিবর্তন করুন।</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="space-y-2">
              <Label htmlFor="current-password">বর্তমান পাসওয়ার্ড</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type={showCurrentPassword ? 'text' : 'password'}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                >
                  {showCurrentPassword ? <EyeOff /> : <Eye />}
                  <span className="sr-only">
                    {showCurrentPassword ? 'Hide password' : 'Show password'}
                  </span>
                </Button>
              </div>
            </div>
             <div className="space-y-2">
              <Label htmlFor="new-password">নতুন পাসওয়ার্ড</Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showNewPassword ? 'text' : 'password'}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                >
                  {showNewPassword ? <EyeOff /> : <Eye />}
                  <span className="sr-only">
                    {showNewPassword ? 'Hide password' : 'Show password'}
                  </span>
                </Button>
              </div>
            </div>
          <Button>পাসওয়ার্ড আপডেট করুন</Button>
        </CardContent>
      </Card>
    </div>
  );
}

    