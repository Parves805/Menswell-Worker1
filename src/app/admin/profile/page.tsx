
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
import { useUser, useAuth } from '@/firebase';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { updateProfile } from 'firebase/auth';

export default function AdminProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const { toast } = useToast();
  
  const [name, setName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
        setName(user.displayName || '');
        setPhotoUrl(user.photoURL || '');
    }
  }, [user]);

  if (isUserLoading || !user) {
    return <p>লোড হচ্ছে...</p>;
  }

  const handleSaveChanges = async () => {
    if (!user || !auth) return;
    setIsSaving(true);
    try {
        await updateProfile(user, { displayName: name, photoURL: photoUrl });
        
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
  
  const currentUserPhoto = photoUrl || `https://picsum.photos/seed/${user.uid}/200/200`;

  return (
    <div className="space-y-6">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>অ্যাডমিন প্রোফাইল</CardTitle>
          <CardDescription>
            আপনার ব্যক্তিগত তথ্য দেখুন এবং সম্পাদনা করুন।
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col items-center gap-4">
             <Avatar className="h-24 w-24 border">
                <AvatarImage
                  src={currentUserPhoto}
                  alt="অ্যাডমিনের ছবি"
                  key={currentUserPhoto}
                />
                <AvatarFallback>
                  {name?.charAt(0) ?? user.email?.charAt(0)}
                </AvatarFallback>
              </Avatar>
            <div className="text-center">
                <h2 className="text-2xl font-bold">{user.displayName}</h2>
                <p className="text-muted-foreground">{user.email}</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">পুরো নাম</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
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
    </div>
  );
}

    