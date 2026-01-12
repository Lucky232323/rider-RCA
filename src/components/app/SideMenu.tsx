'use client';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTrigger,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import {
  History,
  CreditCard,
  Tag,
  Bell,
  Settings,
  Shield,
  HelpCircle,
  LogOut,
  User,
  ChevronRight
} from 'lucide-react';
import type { Screen, User as UserType } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';

import { getTranslation } from '@/lib/translations';

type SideMenuProps = {
  user: UserType | null;
  navigateTo: (screen: Screen) => void;
  onLogout: () => void;
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  currentLanguage?: string;
};

export default function SideMenu({ user, navigateTo, onLogout, children, open, onOpenChange, currentLanguage = 'English' }: SideMenuProps) {

  const t = getTranslation(currentLanguage);

  const mainMenuItems = [
    { screen: 'ride-history' as Screen, label: t.myRides, icon: History, color: 'text-blue-500' },
    { screen: 'payments' as Screen, label: t.payments, icon: CreditCard, color: 'text-green-500' },
    { screen: 'offers' as Screen, label: t.offers, icon: Tag, color: 'text-orange-500' },
  ];

  const supportMenuItems = [
    { screen: 'notifications' as Screen, label: t.notifications, icon: Bell, color: 'text-yellow-500' },
    { screen: 'settings' as Screen, label: t.settings, icon: Settings, color: 'text-slate-500' },
    { screen: 'safety' as Screen, label: t.safety, icon: Shield, color: 'text-red-500' },
    { screen: 'help' as Screen, label: t.help, icon: HelpCircle, color: 'text-purple-500' },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
      {/* Responsive Width: 85% on mobile, fixed 350px on larger screens */}
      <SheetContent side="left" className="w-[85vw] sm:w-[350px] p-0 flex flex-col border-r-0 rounded-r-3xl overflow-hidden bg-white dark:bg-slate-950">

        {/* Premium Header */}
        <SheetHeader className="text-left p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <div className="relative p-6 pt-12 bg-[#F9C935] text-black overflow-hidden cursor-pointer active:opacity-90 transition-opacity"
            onClick={() => {
              navigateTo('profile');
              onOpenChange?.(false);
            }}
          >
            <div className="relative z-10 flex items-center gap-4">
              <Avatar className="h-16 w-16 border-4 border-white shadow-xl ring-2 ring-black/5">
                {/*  Use a reliable avatar service or fallback */}
                <AvatarImage src={user?.name ? undefined : `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'User'}`} />
                <AvatarFallback className="bg-white text-xl font-bold text-black border-2 border-black">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-extrabold truncate leading-tight tracking-tight text-black">
                  {user?.name || 'Guest User'}
                </h2>
              </div>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1 py-4">
          <div className="px-3 space-y-1">
            {mainMenuItems.map((item) => (
              <MenuItem
                key={item.screen}
                item={item}
                navigateTo={(s) => {
                  navigateTo(s);
                  onOpenChange?.(false);
                }}
              />
            ))}
          </div>

          <div className="my-4 px-6">
            <Separator className="bg-slate-100 dark:bg-slate-800" />
          </div>

          <div className="px-3 space-y-1">
            {supportMenuItems.map((item) => (
              <MenuItem
                key={item.screen}
                item={item}
                navigateTo={(s) => {
                  navigateTo(s);
                  onOpenChange?.(false);
                }}
              />
            ))}
          </div>
        </ScrollArea>

        <div className="p-4 mt-auto border-t border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/50">
          <Button
            variant="ghost"
            className="w-full justify-start text-base h-12 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors rounded-xl font-medium"
            onClick={() => {
              onLogout();
              onOpenChange?.(false);
            }}
          >
            <div className="w-8 flex justify-center mr-3">
              <LogOut className="h-5 w-5" />
            </div>
            {t.logout}
          </Button>
          <p className="text-xs text-center text-slate-400 mt-4 font-medium">
            {t.version} 2.4.0
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}


const MenuItem = ({ item, navigateTo }: { item: { screen: Screen, label: string, icon: React.ElementType, color?: string }, navigateTo: (screen: Screen) => void }) => (
  <Button
    variant="ghost"
    className="w-full justify-start text-base h-14 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200 group"
    onClick={() => navigateTo(item.screen)}
  >
    <div className={`w-8 flex justify-center mr-3 transition-transform group-hover:scale-110 ${item.color || 'text-slate-500'}`}>
      <item.icon className="h-5 w-5" />
    </div>
    <span className="font-medium text-slate-700 dark:text-slate-200">{item.label}</span>
  </Button>
);
