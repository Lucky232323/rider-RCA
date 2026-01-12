'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { ArrowLeft, LayoutDashboard, Loader2, ShieldAlert } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Screen, User } from '@/lib/types';
import { useFirebase } from '@/firebase'; // Import Firebase hooks
import { signInWithEmailAndPassword, signOut, User as FirebaseUser } from 'firebase/auth'; // Import Auth functions
import { doc, getDoc } from 'firebase/firestore'; // Import Firestore functions

type AdminLoginPageProps = {
  navigateTo: (screen: Screen) => void;
  onLoginSuccess: (user: User, firebaseUser: FirebaseUser) => void;
};

export default function AdminLoginPage({ navigateTo, onLoginSuccess }: AdminLoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  // Use the Firebase hook to get auth and firestore instances
  const { auth, firestore } = useFirebase();

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !firestore) {
      toast({ variant: 'destructive', title: "System Error", description: "Firebase is not initialized." });
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Authenticate with Email/Password (Firebase Auth)
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // 2. Verify Role in Firestore (Security Check)
      // We check if a document exists in 'adminProfiles' with this User's UID
      const adminDocRef = doc(firestore, 'adminProfiles', firebaseUser.uid);
      const adminDocSnap = await getDoc(adminDocRef);

      if (adminDocSnap.exists()) {
        // --- SUCCESS ---
        const adminData = adminDocSnap.data();

        toast({
          title: "Welcome, Admin",
          description: "Access granted to dashboard."
        });

        // Create the App User object
        const appUser: User = {
          name: adminData.name || "Admin",
          email: adminData.email || email,
          phone: adminData.phone || "",
          gender: 'other' // Admins don't rigidly need gender
        };

        onLoginSuccess(appUser, firebaseUser);

      } else {
        // --- ACCESS DENIED ---
        // User exists in Auth, but is NOT an Admin in Firestore
        await signOut(auth); // Immediately log them out
        toast({
          variant: 'destructive',
          title: "Access Denied",
          description: "You do not have administrative privileges."
        });
      }

    } catch (error: any) {
      console.error("Admin Login Error:", error);
      let msg = "Login failed.";
      if (error.code === 'auth/invalid-credential') msg = "Invalid email or password.";
      if (error.code === 'auth/user-not-found') msg = "No admin account found.";
      if (error.code === 'auth/wrong-password') msg = "Incorrect password.";

      toast({
        variant: 'destructive',
        title: "Login Failed",
        description: msg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 relative overflow-hidden text-slate-900 font-sans">

      {/* Background Dot Pattern */}
      <div className="absolute inset-0 z-0 opacity-[0.4]" style={{
        backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }}></div>

      <Card className="w-full max-w-[400px] shadow-2xl border-0 relative z-10 bg-white/80 backdrop-blur-xl rounded-2xl overflow-hidden">
        {/* Top Blue Accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 to-indigo-600"></div>

        <form onSubmit={handleAdminLogin}>
          <CardHeader className="relative items-center text-center pt-8 pb-2">

            <Button variant="ghost" size="icon" onClick={() => navigateTo('role-selection')} className="absolute top-3 left-3 hover:bg-slate-100 rounded-full h-8 w-8 text-slate-500" type="button">
              <ArrowLeft className="h-5 w-5" />
            </Button>

            <div className="p-4 bg-blue-50 rounded-full w-20 h-20 flex items-center justify-center mb-4 ring-8 ring-blue-50/50">
              <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-600/20">
                <LayoutDashboard className="h-8 w-8 text-white" />
              </div>
            </div>

            <CardTitle className="text-2xl font-bold tracking-tight text-slate-800">Admin Portal</CardTitle>
            <CardDescription className="text-slate-500 font-medium">Secure access for management</CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 px-8 pb-6">

            <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg flex gap-3 items-start">
              <ShieldAlert className="h-5 w-5 shrink-0 text-blue-600 mt-0.5" />
              <p className="text-xs text-blue-800 font-medium leading-relaxed">This area is restricted. All login attempts are logged for security.</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="font-bold text-slate-700">Admin Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@rapido.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11 border-slate-200 focus-visible:ring-blue-600 bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="font-bold text-slate-700">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11 border-slate-200 focus-visible:ring-blue-600 bg-white"
              />
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4 px-8 pb-8 pt-2">
            <Button type="submit" className="w-full h-12 text-base font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 rounded-xl transition-all active:scale-[0.98]" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...</> : 'Authenticate'}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <p className="absolute bottom-6 text-slate-400 text-xs font-semibold uppercase tracking-widest pointer-events-none">Restricted Area • Authorized Personnel Only</p>
    </div>
  );
}
