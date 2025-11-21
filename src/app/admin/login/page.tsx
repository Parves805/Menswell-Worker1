'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { GarmentFlowIcon } from '@/components/icons';
import { useAuth, useUser, FirebaseClientProvider } from '@/firebase';
import { FormEvent, useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff } from 'lucide-react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'next/navigation';

const ADMIN_EMAIL = 'mafuz@gmail.com';

function AdminLoginPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isUserLoading && user) {
      if (user.email === ADMIN_EMAIL) {
        router.replace('/admin/dashboard');
      }
    }
  }, [user, isUserLoading, router]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!auth || !email || !password) {
      toast({
        variant: 'destructive',
        title: 'ফর্ম অসম্পূর্ণ',
        description: 'অনুগ্রহ করে আপনার ইমেইল এবং পাসওয়ার্ড দিন।',
      });
      return;
    }
    
    if (email !== ADMIN_EMAIL) {
        toast({
            variant: 'destructive',
            title: 'প্রবেশাধিকার নেই',
            description: 'শুধুমাত্র অ্যাডমিন এই পেজে লগইন করতে পারবেন।',
        });
        return;
    }

    setIsSubmitting(true);

    try {
        // First, try the provided specific password for development
        await signInWithEmailAndPassword(auth, email, 'Mafuz@123');
        toast({
            title: 'লগইন সফল হয়েছে',
            description: 'আপনাকে ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে।',
        });
    } catch (error: any) {
        // Fallback to the password entered by the user if the dev one fails
        try {
            await signInWithEmailAndPassword(auth, email, password);
            toast({
                title: 'লগইন সফল হয়েছে',
                description: 'আপনাকে ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে।',
            });
        } catch (finalError: any) {
            let description = "একটি অজানা ত্রুটি ঘটেছে।";
            if (finalError.code === 'auth/invalid-credential' || finalError.code === 'auth/wrong-password' || finalError.code === 'auth/user-not-found') {
                description = "আপনার দেওয়া ইমেইল বা পাসওয়ার্ড সঠিক নয়।";
            }
            toast({
                variant: "destructive",
                title: "লগইন ব্যর্থ হয়েছে",
                description: description,
            });
        }
    } finally {
        setIsSubmitting(false);
    }
  };

  if (isUserLoading || (user && user.email === ADMIN_EMAIL)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted">
        <p>অ্যাডমিন প্যানেল লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-muted">
       <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="items-center text-center">
          <GarmentFlowIcon className="mb-4 h-12 w-12 text-primary" />
          <CardTitle className="text-2xl font-bold">অ্যাডমিন লগইন</CardTitle>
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
                    placeholder="********"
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
                  </Button>
                </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'লগইন করা হচ্ছে...' : 'লগইন করুন'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default function AdminLoginPageWrapper() {
  return (
    <FirebaseClientProvider>
        <AdminLoginPage />
    </FirebaseClientProvider>
  )
}
