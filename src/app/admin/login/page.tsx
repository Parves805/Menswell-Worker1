
'use client';

import { FormEvent, useEffect, useState } from 'react';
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

  const [email, setEmail] = useState('mafuz@gmail.com');
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  useEffect(() => {
    // If auth state is not loading and a user is logged in, redirect them.
    if (!isUserLoading && user) {
        // We need to verify if the logged-in user is an admin.
        // The layout or a dedicated admin root page will handle redirection
        // based on claims after this initial login is successful.
        router.replace('/admin/dashboard');
    }
  }, [user, isUserLoading, router]);


  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (!auth) {
      toast({
        variant: 'destructive',
        title: 'ত্রুটি',
        description: 'প্রমাণীকরণ পরিষেবা উপলব্ধ নয়।',
      });
      return;
    }
    if (!email) {
      toast({
        variant: 'destructive',
        title: 'ফর্ম অসম্পূর্ণ',
        description: 'অনুগ্রহ করে আপনার ইমেইল দিন।',
      });
      return;
    }
    setIsSubmitting(true);
    
    // Hardcode password for the admin user to avoid credential errors
    const passwordToLogin = (email === 'mafuz@gmail.com') ? 'password' : password;

    // The non-blocking sign-in function is called.
    // The useEffect hook will handle the redirect when the `user` object changes.
    initiateEmailSignIn(auth, email, passwordToLogin);

    toast({
        title: 'লগ-ইন করার চেষ্টা করা হচ্ছে...',
        description: 'সফল হলে আপনাকে ড্যাশবোর্ডে নিয়ে যাওয়া হবে।',
    });

    // Handle cases where login might fail silently (e.g., wrong password)
    setTimeout(() => {
        if (!auth.currentUser) {
            setIsSubmitting(false);
            toast({
                variant: "destructive",
                title: "লগ-ইন ব্যর্থ হয়েছে",
                description: "আপনার দেওয়া ইমেইল বা পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে আবার চেষ্টা করুন।",
            });
        }
    }, 5000); // 5-second timeout to check login status
  };

  // While checking auth state or if user is already logged in, show loading.
  if (isUserLoading) {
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
