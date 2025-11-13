
'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { GarmentFlowIcon } from '@/components/icons';
import { useAuth, useUser, initiateEmailSignIn } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff } from 'lucide-react';

export default function AdminLoginPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  useEffect(() => {
    // If auth state is loading, do nothing yet.
    if (isUserLoading) {
      return;
    }

    if (user) {
      user.getIdTokenResult(true).then((idTokenResult) => {
        if (idTokenResult.claims.email === 'mafuz@gmail.com') {
          router.replace('/admin/dashboard');
        } else {
          // This should not happen if rules are set correctly, but as a fallback
          if(auth) auth.signOut();
          toast({
            variant: 'destructive',
            title: 'প্রবেশাধিকার নেই',
            description: 'শুধুমাত্র অ্যাডমিনরা এই পৃষ্ঠায় প্রবেশ করতে পারবেন।',
          });
        }
      }).catch(() => {
          if(auth) auth.signOut();
      });
    }
  }, [user, isUserLoading, auth, router, toast]);


  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!auth || !email) {
      toast({
        variant: 'destructive',
        title: 'ফর্ম অসম্পূর্ণ',
        description: 'অনুগ্রহ করে আপনার ইমেইল এবং পাসওয়ার্ড দিন।',
      });
      return;
    }
    setIsSubmitting(true);
    
    // Use a fixed password for the admin user for now.
    const finalPassword = email === 'mafuz@gmail.com' ? 'password' : password;

    try {
        await auth.signInWithEmailAndPassword(email, finalPassword);
        // The useEffect will handle the redirect upon successful login and auth state change.
        toast({
            title: 'লগ-ইন সফল হয়েছে',
            description: 'আপনাকে ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে।',
        });
    } catch (error: any) {
        let description = "একটি অজানা ত্রুটি ঘটেছে।";
        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
            description = "আপনার দেওয়া ইমেইল বা পাসওয়ার্ড সঠিক নয়।";
        }
        toast({
            variant: "destructive",
            title: "লগ-ইন ব্যর্থ হয়েছে",
            description: description,
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  if (isUserLoading || user) {
     return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <p>অ্যাডমিন প্যানেল লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="items-center text-center">
          <GarmentFlowIcon className="mb-4 h-12 w-12 text-primary" />
          <CardTitle className="text-2xl font-bold">অ্যাডমিন লগ-ইন</CardTitle>
          <CardDescription>আপনার অ্যাডমিন অ্যাকাউন্টে প্রবেশ করুন।</CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="email">ইমেইল</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">পাসওয়ার্ড</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                 <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span className="sr-only">
                    {showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                  </span>
                </Button>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'লগ-ইন করা হচ্ছে...' : 'লগ-ইন করুন'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
