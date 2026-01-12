'use client';
import Layout from '@/components/app/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  ChevronRight,
  User,
  Heart,
  SlidersHorizontal,
  AppWindow,
  Info,
  Beaker,
  LogOut,
  Trash2,
  Shield,
  Bell
} from 'lucide-react';
import type { Screen } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useFirebase } from '@/firebase';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Check } from 'lucide-react';

type SettingsPageProps = {
  navigateTo: (screen: Screen) => void;
  onLogout: () => void;
  onBack?: () => void;
  currentLanguage: string;
  onLanguageChange: (lang: string) => void;
};

export default function SettingsPage({ navigateTo, onLogout, onBack, currentLanguage, onLanguageChange }: SettingsPageProps) {
  const { toast } = useToast();
  const { auth } = useFirebase();

  const handleDummyClick = () => {
    toast({
      title: "Coming Soon!",
      description: "This feature is under development."
    });
  };

  const handleLogoutClick = () => {
    if (auth) {
      auth.signOut().then(() => {
        onLogout();
        toast({ title: "Logged out successfully" });
      }).catch((error) => {
        toast({ variant: 'destructive', title: "Logout failed", description: error.message });
      });
    }
  }

  const generalItems = [
    { label: 'Notifications', icon: Bell, action: () => navigateTo('notifications') },
    { label: 'Favourites', icon: Heart, action: handleDummyClick },
    { label: 'Privacy & Security', icon: Shield, action: () => navigateTo('safety') },
  ];

  const languages = ['English', 'Telugu', 'Hindi', 'Tamil'];

  return (
    <Layout title="Settings" navigateTo={navigateTo} onBack={onBack} showHeader={false}>
      <div className="bg-slate-50 min-h-screen pb-20">
        {/* Rapido Yellow Header Extension */}
        <div className="bg-[#F9C935] pt-6 px-4 pb-12 rounded-b-[2rem] shadow-sm mb-6">
          <div className="flex items-center mb-4">
            <Button
              variant="ghost"
              size="icon"
              className="mr-2 hover:bg-black/10 -ml-2"
              onClick={() => onBack ? onBack() : navigateTo('home')}
            >
              <ChevronRight className="h-8 w-8 text-black rotate-180" />
            </Button>
            <h1 className="text-2xl font-extrabold text-black">Settings</h1>
          </div>
          <p className="text-black/70 font-medium pl-1">Manage your app preferences</p>
        </div>

        <div className="px-4 space-y-6 -mt-10 relative z-10">

          {/* General Section */}
          <section>
            <Card className="border-none shadow-md overflow-hidden rounded-2xl">
              <CardContent className="p-0 bg-white">
                <div className="divide-y divide-slate-50">
                  {generalItems.map((item, index) => (
                    <button
                      key={index}
                      className="flex items-center w-full p-4 text-left hover:bg-yellow-50/30 active:bg-yellow-50 transition-colors"
                      onClick={item.action}
                    >
                      <div className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center mr-4 text-slate-600">
                        <item.icon className="h-5 w-5" />
                      </div>
                      <span className="flex-1 text-base font-bold text-slate-800">{item.label}</span>
                      <ChevronRight className="h-5 w-5 text-slate-300" />
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          {/* App Section */}
          <section>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1 mb-3">App Preferences</h3>
            <Card className="border-none shadow-md overflow-hidden rounded-2xl">
              <CardContent className="p-0 bg-white">
                <div className="divide-y divide-slate-50">

                  {/* Language Selector */}
                  <Sheet>
                    <SheetTrigger asChild>
                      <button className="flex items-center w-full p-4 text-left hover:bg-yellow-50/30 active:bg-yellow-50 transition-colors">
                        <div className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center mr-4 text-slate-600">
                          <AppWindow className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <span className="block text-base font-bold text-slate-800">App Language</span>
                          <span className="text-xs text-slate-400 font-medium">{currentLanguage}</span>
                        </div>
                        <ChevronRight className="h-5 w-5 text-slate-300" />
                      </button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="rounded-t-3xl p-0 min-h-[50vh]">
                      <SheetHeader className="p-6 text-left border-b border-slate-100">
                        <SheetTitle className="text-xl font-bold">Select Language</SheetTitle>
                      </SheetHeader>
                      <div className="p-4 space-y-2">
                        {languages.map((lang) => (
                          <button
                            key={lang}
                            onClick={() => onLanguageChange(lang)} // Click selects and ideally closes sheet if triggered via state, but Radix Sheet closes on interaction if properly wrapped or if we controll open state. For now let's rely on user closing or simple selection feedback.
                            className={`w-full flex items-center justify-between p-4 rounded-xl text-left font-bold text-lg transition-all ${currentLanguage === lang ? 'bg-yellow-400 text-black' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                          >
                            {lang}
                            {currentLanguage === lang && <Check className="h-6 w-6" />}
                          </button>
                        ))}
                      </div>
                    </SheetContent>
                  </Sheet>

                  <button
                    className="flex items-center w-full p-4 text-left hover:bg-yellow-50/30 active:bg-yellow-50 transition-colors"
                    onClick={handleDummyClick}
                  >
                    <div className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center mr-4 text-slate-600">
                      <Info className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <span className="block text-base font-bold text-slate-800">About</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-slate-300" />
                  </button>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Actions */}
          <div className="space-y-3 pt-2">
            <button
              className="flex items-center justify-center w-full p-4 bg-white hover:bg-red-50 text-red-600 rounded-2xl shadow-sm border border-red-100 font-bold transition-all active:scale-95"
              onClick={handleLogoutClick}
            >
              <LogOut className="h-5 w-5 mr-2" />
              Logout
            </button>
            <button
              className="flex items-center justify-center w-full p-3 text-slate-400 hover:text-red-500 font-medium text-sm transition-colors"
              onClick={handleDummyClick}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Account
            </button>
          </div>

        </div>
      </div>
    </Layout>
  );
}
