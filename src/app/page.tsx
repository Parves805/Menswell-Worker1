
'use client';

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
import { useAuth, useUser } from '@/firebase';
import { FormEvent, useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff } from 'lucide-react';
import { signInWithEmailAndPassword } from 'firebase/auth';

const USER_CREDENTIAL_KEY = 'garmentflow_user_credential';

export default function LoginPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberedCredential, setRememberedCredential] = useState<string | null>(null);

  useEffect(() => {
    const savedCredential = localStorage.getItem(USER_CREDENTIAL_KEY);
    if (savedCredential) {
      setRememberedCredential(savedCredential);
      setEmail(savedCredential);
    }
  }, []);

  useEffect(() => {
    if (!isUserLoading && user) {
        // Save credential on successful login
        const savedCredential = localStorage.getItem(USER_CREDENTIAL_KEY);
        const userIdentifier = user.email;
        if (userIdentifier && userIdentifier !== savedCredential) {
            localStorage.setItem(USER_CREDENTIAL_KEY, userIdentifier);
        }
      router.replace('/dashboard');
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
    setIsSubmitting(true);

    try {
        await signInWithEmailAndPassword(auth, email, password);
        toast({
            title: 'লগইন সফল হয়েছে',
            description: 'আপনাকে ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে।',
        });
        // onAuthStateChanged will handle the redirect
    } catch (error: any) {
        console.error("Login Error:", error.code);
        let description = "একটি অজানা ত্রুটি ঘটেছে।";
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
            description = "আপনার দেওয়া ইমেইল বা পাসওয়ার্ড সঠিক নয়।";
        }
        toast({
            variant: "destructive",
            title: "লগইন ব্যর্থ হয়েছে",
            description: description,
        });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const handleForgetCredential = () => {
    localStorage.removeItem(USER_CREDENTIAL_KEY);
    setRememberedCredential(null);
    setEmail('');
    setPassword('');
  }


  if (isUserLoading || user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <p>লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="items-center text-center">
          <GarmentFlowIcon className="mb-4 h-12 w-12 text-primary" />
          <CardTitle className="text-2xl font-bold">লগইন করুন</CardTitle>
          <CardDescription>আপনার অ্যাকাউন্টে প্রবেশ করতে ইমেইল ও পাসওয়ার্ড দিন।</CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <div className="flex justify-between items-center">
                 <Label htmlFor="email">ইমেইল</Label>
                 {rememberedCredential && (
                    <Button variant="link" size="sm" type="button" className="h-auto p-0 text-xs" onClick={handleForgetCredential}>
                      পরিবর্তন করুন
                    </Button>
                 )}
              </div>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!!rememberedCredential}
                className={!!rememberedCredential ? 'bg-muted/50' : ''}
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
                    <span className="sr-only">
                      {showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                    </span>
                  </Button>
                </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'লগইন করা হচ্ছে...' : 'লগইন করুন'}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              কোনো অ্যাকাউন্ট নেই?{' '}
              <Link href="/signup" className="underline">
                নিবন্ধন করুন
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
