'use client';
import { useState, ChangeEvent } from 'react';
import Layout from '@/components/app/Layout';
import type { Screen, User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Edit,
  User as UserIcon,
  Phone,
  Mail,
  Home,
  Briefcase,
  MapPin,
  LogOut,
  Trash2,
  Star,
  ChevronRight,
  ShieldCheck,
  Camera
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type ProfilePageProps = {
  user: User | null;
  navigateTo: (screen: Screen) => void;
  onUserUpdate: (user: User) => void;
  onLogout: () => void;
  onBack?: () => void;
};

export default function ProfilePage({ user, navigateTo, onUserUpdate, onLogout, onBack }: ProfilePageProps) {
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const { toast } = useToast();

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target && typeof e.target.result === 'string') {
          setProfilePic(e.target.result);
          toast({ title: 'Profile picture updated!' });
        }
      };
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  return (
    <Layout title="My Profile" navigateTo={navigateTo} onBack={onBack} showHeader={false}>
      <div className="bg-slate-50 min-h-screen pb-20">

        {/* Rapido Yellow Header */}
        <div className="relative bg-[#F9C935] pb-24 pt-6 px-4 rounded-b-[2.5rem]">
          {/* Back Button */}
          <div className="absolute top-6 left-4 z-20">
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-black/10"
              onClick={() => onBack ? onBack() : navigateTo('home')}
            >
              <ChevronRight className="h-8 w-8 text-black rotate-180" />
            </Button>
          </div>

          <div className="flex flex-col items-center text-center pt-8">

            <div className="relative mb-3 group cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                id="profile-pic-upload"
                onChange={handleImageUpload}
              />
              <label htmlFor="profile-pic-upload" className="cursor-pointer block relative">
                <Avatar className="h-28 w-28 border-4 border-white shadow-xl ring-4 ring-[#F9C935]/50">
                  <AvatarImage src={profilePic || undefined} className="object-cover" />
                  <AvatarFallback className="text-4xl font-bold bg-white text-black">
                    {user?.name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute bottom-1 right-1 bg-black text-white p-2 rounded-full shadow-lg border-2 border-white transform transition-transform group-hover:scale-110">
                  <Camera className="h-4 w-4" />
                </div>
              </label>
            </div>

            <h2 className="text-2xl font-extrabold text-black tracking-tight">{user?.name || 'Guest User'}</h2>
            <p className="text-black/80 font-medium font-mono">{user?.phone || '+91 98765 43210'}</p>

            <div className="flex items-center gap-2 mt-3 bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full border border-black/5 shadow-sm">
              <div className="flex items-center gap-1 bg-white px-2 py-0.5 rounded-full text-xs font-bold text-black shadow-sm">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" /> 4.8
              </div>
              <span className="text-xs font-semibold text-black/80">Gold Member</span>
            </div>

          </div>
        </div>

        {/* Floating Content Cards */}
        <div className="px-4 -mt-16 space-y-4 relative z-10">

          {/* Personal Info */}
          <Card className="border-none shadow-lg rounded-2xl overflow-hidden">
            <CardHeader className="bg-white border-b border-slate-100 p-4">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <UserIcon className="h-4 w-4" /> Account Info
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 bg-white">
              <div className="divide-y divide-slate-100">
                <div className="flex items-center p-4 hover:bg-slate-50 transition-colors">
                  <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center mr-4 flex-shrink-0 text-slate-600">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-400 font-bold uppercase">Email Address</p>
                    <p className="text-sm font-semibold text-slate-900 truncate">{user?.email || 'Add email'}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300" />
                </div>
                <div className="flex items-center p-4 hover:bg-slate-50 transition-colors">
                  <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center mr-4 flex-shrink-0 text-slate-600">
                    <UserIcon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-400 font-bold uppercase">Gender</p>
                    <p className="text-sm font-semibold text-slate-900 capitalize">{user?.gender || 'Add gender'}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300" />
                </div>
                <div className="flex items-center p-4 hover:bg-slate-50 transition-colors">
                  <div className="h-10 w-10 bg-green-50 rounded-full flex items-center justify-center mr-4 flex-shrink-0 text-green-600">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-400 font-bold uppercase">KYC Status</p>
                    <p className="text-sm font-semibold text-green-600">Verified</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Places */}
          <Card className="border-none shadow-lg rounded-2xl overflow-hidden">
            <CardHeader className="bg-white border-b border-slate-100 p-4">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <MapPin className="h-4 w-4" /> Saved Locations
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 bg-white">
              <div className="divide-y divide-slate-100">
                <button className="w-full flex items-center p-4 hover:bg-yellow-50/50 transition-colors" onClick={() => toast({ title: "Coming Soon" })}>
                  <div className="h-10 w-10 bg-black/5 rounded-full flex items-center justify-center mr-4 flex-shrink-0 text-black">
                    <Home className="h-5 w-5" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="text-sm font-bold text-slate-900">Home</p>
                    <p className="text-xs text-slate-500">Add your home address</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300" />
                </button>
                <button className="w-full flex items-center p-4 hover:bg-yellow-50/50 transition-colors" onClick={() => toast({ title: "Coming Soon" })}>
                  <div className="h-10 w-10 bg-black/5 rounded-full flex items-center justify-center mr-4 flex-shrink-0 text-black">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="text-sm font-bold text-slate-900">Work</p>
                    <p className="text-xs text-slate-500">Add your work address</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300" />
                </button>
              </div>
            </CardContent>
          </Card>

          <div className="pt-4 pb-8 space-y-4">
            <Button
              className="w-full h-14 bg-black text-white hover:bg-slate-800 text-lg font-bold rounded-xl shadow-lg"
              onClick={onLogout}
            >
              <LogOut className="mr-2 h-5 w-5" /> Log Out
            </Button>

            <button
              className="flex items-center justify-center gap-2 w-full text-xs font-medium text-slate-400 hover:text-red-500 transition-colors p-2"
              onClick={() => toast({ title: "Contact Support", description: "Account deletion request initiated." })}
            >
              <Trash2 className="h-3 w-3" /> Delete My Account
            </button>
          </div>

        </div>
      </div>
    </Layout>
  );
}
