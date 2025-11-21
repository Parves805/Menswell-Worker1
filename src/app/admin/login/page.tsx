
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
import { useAuth, useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff } from 'lucide-react';
import { signInWithEmailAndPassword } from 'firebase/auth';

const ADMIN_EMAIL = 'mafuz@gmail.com';

export default function AdminLoginPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // This effect handles redirection for already logged-in users.
  useEffect(() => {
     if (!isUserLoading && user && user.email === ADMIN_EMAIL) {
        // If the user is loaded, is the admin, and is on the login page,
        // redirect them to the dashboard.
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
    
    setIsSubmitting(true);
    
    signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            // The useEffect hook will handle the redirection upon successful login
            // and auth state change.
             toast({
                title: 'লগ-ইন সফল হয়েছে',
                description: 'সফল হলে আপনাকে ড্যাশবোর্ডে নিয়ে যাওয়া হবে।',
            });
        })
        .catch(error => {
             let description = "আপনার দেওয়া ইমেইল বা পাসওয়ার্ড সঠিক নয়।";
             if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
                description = "আপনার দেওয়া ইমেইল বা পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে আবার চেষ্টা করুন।";
            } else if (error.code === 'auth/too-many-requests') {
                description = "অনেকবার চেষ্টা করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।";
            }
             toast({
                variant: "destructive",
                title: "লগ-ইন ব্যর্থ হয়েছে",
                description: description,
            });
        })
        .finally(() => {
            setIsSubmitting(false);
        });
  };
  
  // While checking auth state, or if the user is already the admin
  // (and the redirect is in progress), show a loading message.
  // This prevents the login form from flashing on the screen.
  if (isUserLoading || (user && user.email === ADMIN_EMAIL)) {
     return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted">
        <p>অ্যাডমিন প্যানেল লোড হচ্ছে...</p>
      </div>
    );
  }

  // If not loading and not an admin, show the login form.
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-md shadow-2xl">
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
                placeholder="আপনার অ্যাডমিন ইমেইল"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                 autoComplete="off"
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
                   autoComplete="off"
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
