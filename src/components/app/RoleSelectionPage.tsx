'use client';
import { Bike, Shield, UserCog, ChevronRight } from 'lucide-react';
import { Card } from '../ui/card';

type RoleSelectionPageProps = {
  onRoleSelect: (role: 'rider' | 'captain' | 'admin') => void;
};

export default function RoleSelectionPage({ onRoleSelect }: RoleSelectionPageProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-[#F9C935] to-black p-6 relative overflow-hidden">

      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-10">
        <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-white rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-black rounded-full blur-3xl"></div>
      </div>

      <div className="text-center mb-10 relative z-10 animate-in fade-in slide-in-from-top-4 duration-700">
        <h1 className="text-5xl font-extrabold text-white tracking-tight drop-shadow-md mb-2">RIDER</h1>
        <p className="text-black/80 font-medium text-lg bg-white/20 backdrop-blur-sm px-4 py-1 rounded-full inline-block">Your smart ride-hailing app</p>
      </div>

      <div className="w-full max-w-sm space-y-4 relative z-10">

        {/* Rider Card */}
        <Card
          className="group relative overflow-hidden border-0 shadow-xl bg-white/95 backdrop-blur hover:bg-white cursor-pointer transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-1 animate-in slide-in-from-bottom-4 fade-in fill-mode-backwards delay-100"
          onClick={() => onRoleSelect('rider')}
        >
          <div className="absolute top-0 left-0 w-1.5 h-full bg-[#F9C935]"></div>
          <div className="p-5 flex items-center gap-5">
            <div className="h-14 w-14 rounded-full bg-[#F9C935]/20 flex items-center justify-center group-hover:bg-[#F9C935] transition-colors duration-300">
              <Bike className="h-7 w-7 text-black group-hover:scale-110 transition-transform" />
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-xl text-slate-900 group-hover:text-black">Continue as Rider</h2>
              <p className="text-slate-500 text-sm font-medium group-hover:text-slate-600">Book and manage your rides</p>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-black group-hover:translate-x-1 transition-all" />
          </div>
        </Card>

        {/* Captain Card */}
        <Card
          className="group relative overflow-hidden border-0 shadow-xl bg-white/95 backdrop-blur hover:bg-white cursor-pointer transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-1 animate-in slide-in-from-bottom-4 fade-in fill-mode-backwards delay-200"
          onClick={() => onRoleSelect('captain')}
        >
          <div className="absolute top-0 left-0 w-1.5 h-full bg-black"></div>
          <div className="p-5 flex items-center gap-5">
            <div className="h-14 w-14 rounded-full bg-black/10 flex items-center justify-center group-hover:bg-black transition-colors duration-300">
              <Shield className="h-7 w-7 text-black group-hover:text-[#F9C935] group-hover:scale-110 transition-transform" />
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-xl text-slate-900 group-hover:text-black">Captain Login</h2>
              <p className="text-slate-500 text-sm font-medium group-hover:text-slate-600">Manage your rides and earnings</p>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-black group-hover:translate-x-1 transition-all" />
          </div>
        </Card>

        {/* Admin Card */}
        <Card
          className="group relative overflow-hidden border-0 shadow-xl bg-white/95 backdrop-blur hover:bg-white cursor-pointer transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-1 animate-in slide-in-from-bottom-4 fade-in fill-mode-backwards delay-300"
          onClick={() => onRoleSelect('admin')}
        >
          <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-400"></div>
          <div className="p-5 flex items-center gap-5">
            <div className="h-14 w-14 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-slate-800 transition-colors duration-300">
              <UserCog className="h-7 w-7 text-slate-600 group-hover:text-white group-hover:scale-110 transition-transform" />
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-xl text-slate-900 group-hover:text-black">Admin Login</h2>
              <p className="text-slate-500 text-sm font-medium group-hover:text-slate-600">Access management dashboard</p>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-black group-hover:translate-x-1 transition-all" />
          </div>
        </Card>

      </div>

      <p className="absolute bottom-6 text-white/40 text-xs font-medium tracking-widest uppercase">Version 2.4.0 • Made with ❤️</p>
    </div>
  );
}
