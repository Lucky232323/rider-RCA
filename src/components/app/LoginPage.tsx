'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import type { User, Screen } from '@/lib/types';
import { ArrowLeft, Mail, Lock, User as UserIcon, Phone, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useFirebase } from '@/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, sendPasswordResetEmail, User as FirebaseUser } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { setDoc, doc, getDoc } from 'firebase/firestore';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

// Update prop type to accept role
type LoginPageProps = {
  onLoginSuccess: (user: User, firebaseUser: FirebaseUser, role?: 'rider' | 'captain' | 'admin') => void;
  navigateTo: (screen: Screen) => void;
};

export default function LoginPage({ onLoginSuccess, navigateTo }: LoginPageProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);
  const { toast } = useToast();
  const { auth, firestore } = useFirebase();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !firestore) return;
    setIsSubmitting(true);

    try {
      let userToUse: FirebaseUser;

      if (isSignUp) {
        // --- SIGN UP FLOW ---
        if (!name || !email || !password || !gender) {
          throw new Error("Please fill in all required fields (Name, Email, Password, Gender).");
        }

        // 1. Create Auth User
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        userToUse = credential.user;

        // 2. Update Display Name
        await updateProfile(userToUse, { displayName: name });

        // 3. Create Firestore Profile
        const newUser: User = { name, email, phone: phone || '', gender: gender as any };
        await setDoc(doc(firestore, "userProfiles", userToUse.uid), {
          id: userToUse.uid,
          name,
          email,
          phoneNumber: phone || '',
          gender,
          createdAt: new Date().toISOString(),
          isRider: true
        });

        toast({ title: "Account Created! 🎉", description: "Welcome to the family." });
        onLoginSuccess(newUser, userToUse, 'rider');

      } else {
        // --- LOGIN FLOW ---
        if (!email || !password) throw new Error("Please enter email and password.");

        const credential = await signInWithEmailAndPassword(auth, email, password);
        userToUse = credential.user;

        // Fetch Profile
        const userDoc = await getDoc(doc(firestore, 'userProfiles', userToUse.uid));

        if (userDoc.exists()) {
          const userData = userDoc.data() as any;
          onLoginSuccess({
            name: userData.name || userToUse.displayName || 'User',
            email: userData.email || userToUse.email || '',
            phone: userData.phoneNumber || '',
            gender: userData.gender || ''
          }, userToUse, 'rider');
          toast({ title: "Welcome back!", description: `Good to see you, ${userData.name || 'Rider'}` });
        } else {
          // Fallback for older users or missing profiles
          toast({ title: "Profile Missing", description: "Please update your profile in settings." });
          onLoginSuccess({ name: userToUse.displayName || 'User', email: userToUse.email || '', phone: '' }, userToUse, 'rider');
        }
      }
    } catch (error: any) {
      console.error("Auth Error:", error);
      let msg = "Something went wrong.";

      // Detailed Error Handling
      if (error.code === 'auth/email-already-in-use') msg = "That email is already registered.";
      else if (error.code === 'auth/invalid-credential') msg = "Invalid email or password.";
      else if (error.code === 'auth/weak-password') msg = "Password should be at least 6 characters.";
      else if (error.code === 'auth/network-request-failed') msg = "Network error. Check your connection.";
      else if (error.code === 'auth/operation-not-allowed') msg = "Email/Password login is not enabled in Firebase.";
      else if (error.message) msg = error.message;

      toast({ variant: 'destructive', title: "Login Error", description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast({ variant: 'destructive', title: "Email Required", description: "Please enter your email address first." });
      return;
    }
    if (!auth) return;
    setForgotPasswordLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      toast({ title: "Email Sent", description: "Check your inbox for password reset instructions." });
    } catch (err: any) {
      toast({ variant: 'destructive', title: "Error", description: err.message });
    } finally {
      setForgotPasswordLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 font-sans relative">
      {/* Yellow Header Bar */}
      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-yellow-400 to-yellow-500 z-20"></div>

      <header className="flex items-center p-4 bg-transparent absolute top-0 w-full z-10">
        <Button variant="ghost" size="icon" onClick={() => navigateTo('role-selection')} className="mr-2 hover:bg-slate-100 rounded-full h-10 w-10">
          <ArrowLeft className="h-6 w-6 text-slate-800" />
        </Button>
      </header>

      <div className="flex-grow flex items-center justify-center p-6 relative">
        <div className="w-full max-w-[400px] space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

          <div className="text-center space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#F9C935] drop-shadow-sm">
              {isSignUp ? "Create Account" : "Welcome Back"}
            </h1>
            <p className="text-slate-500 font-medium">
              {isSignUp ? "Join us to start riding instantly" : "Enter your credentials to continue"}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-5">

            {/* --- SIGN UP FIELDS --- */}
            {isSignUp && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="font-bold text-slate-700">Full Name</Label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <Input placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} className="pl-9 h-11 border-slate-200 focus-visible:ring-[#F9C935] bg-slate-50" required />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-bold text-slate-700">Phone (Optional)</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <Input type="tel" placeholder="987..." value={phone} onChange={e => setPhone(e.target.value)} className="pl-9 h-11 border-slate-200 focus-visible:ring-[#F9C935] bg-slate-50" />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bold text-slate-700">Gender</Label>
                  <RadioGroup onValueChange={setGender} value={gender} className="flex gap-3">
                    <div className="flex-1">
                      <RadioGroupItem value="male" id="male" className="peer sr-only" />
                      <Label
                        htmlFor="male"
                        className="flex flex-col items-center justify-center rounded-lg border-2 border-slate-200 bg-white p-2 hover:bg-slate-50 peer-data-[state=checked]:border-[#F9C935] peer-data-[state=checked]:bg-yellow-50 [&:has([data-state=checked])]:border-[#F9C935] cursor-pointer transition-all"
                      >
                        <span className="text-sm font-bold text-slate-700">Male</span>
                      </Label>
                    </div>
                    <div className="flex-1">
                      <RadioGroupItem value="female" id="female" className="peer sr-only" />
                      <Label
                        htmlFor="female"
                        className="flex flex-col items-center justify-center rounded-lg border-2 border-slate-200 bg-white p-2 hover:bg-slate-50 peer-data-[state=checked]:border-[#F9C935] peer-data-[state=checked]:bg-yellow-50 [&:has([data-state=checked])]:border-[#F9C935] cursor-pointer transition-all"
                      >
                        <span className="text-sm font-bold text-slate-700">Female</span>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
            )}

            {/* --- COMMON FIELDS --- */}
            <div className="space-y-1.5">
              <Label className="font-bold text-slate-700">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <Input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="pl-9 h-12 border-slate-200 focus-visible:ring-[#F9C935] bg-slate-50 text-base"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label className="font-bold text-slate-700">Password</Label>
                {!isSignUp && (
                  <button type="button" onClick={handleForgotPassword} disabled={forgotPasswordLoading} className="text-xs text-[#F9C935] font-bold hover:underline bg-transparent border-0 p-0 h-auto">
                    {forgotPasswordLoading ? "Sending..." : "Forgot Password?"}
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="pl-9 pr-9 h-12 border-slate-200 focus-visible:ring-[#F9C935] bg-slate-50 text-base"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full h-14 text-base font-extrabold shadow-lg rounded-xl bg-[#F9C935] text-black hover:bg-[#ffe066] transition-transform active:scale-[0.98]" disabled={isSubmitting}>
              {isSubmitting ? (
                <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
              ) : (
                isSignUp ? "Create Account & Ride" : "Login"
              )}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200" /></div>
            <div className="relative flex justify-center text-xs uppercase font-bold tracking-widest"><span className="bg-white px-3 text-slate-400">OR</span></div>
          </div>

          <div className="text-center">
            <p className="text-sm text-slate-500 font-medium">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}
              <Button
                variant="link"
                className="font-extrabold text-base ml-1 text-[#F9C935] hover:text-[#eebb22] p-0 h-auto underline decoration-2 underline-offset-4"
                onClick={() => setIsSignUp(!isSignUp)}
              >
                {isSignUp ? "Login here" : "Sign up here"}
              </Button>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
