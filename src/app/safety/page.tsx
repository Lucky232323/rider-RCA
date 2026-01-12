'use client';
import Layout from '@/components/app/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Screen } from '@/lib/types';
import { ShieldAlert, Share2, PhoneCall, AlertTriangle, ChevronRight } from 'lucide-react';

type SafetyPageProps = {
    navigateTo: (screen: Screen) => void;
    onBack?: () => void;
};

const safetyFeatures = [
    {
        icon: Share2,
        title: "Share Ride Details",
        description: "Share live location with friends or family.",
        action: "Share"
    },
    {
        icon: PhoneCall,
        title: "24/7 Safety Support",
        description: "Immediate assistance from our safety team.",
        action: "Call"
    },
    {
        icon: AlertTriangle,
        title: "Report an Issue",
        description: "Let us know if something didn't go right.",
        action: "Report"
    }
];

export default function SafetyPage({ navigateTo, onBack }: SafetyPageProps) {
    return (
        <Layout title="Safety Toolkit" navigateTo={navigateTo} onBack={onBack} showHeader={false}>
            <div className="bg-slate-50 min-h-screen pb-20">
                {/* Header */}
                <div className="bg-[#F9C935] pt-6 px-4 pb-24 rounded-b-[2.5rem] shadow-sm mb-6">
                    <div className="flex items-center">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="mr-2 hover:bg-black/10 -ml-2"
                            onClick={() => onBack ? onBack() : navigateTo('home')}
                        >
                            <ChevronRight className="h-8 w-8 text-black rotate-180" />
                        </Button>
                        <h1 className="text-2xl font-extrabold text-black">Safety First</h1>
                        <div className="ml-auto bg-white/20 p-2 rounded-full">
                            <ShieldAlert className="h-6 w-6 text-black" />
                        </div>
                    </div>
                    <p className="text-black/70 font-medium max-w-[250px] leading-tight mt-2 pl-2">We are committed to making every ride safe and secure.</p>
                </div>

                <div className="px-4 space-y-4 -mt-16 relative z-10">

                    {/* SOS Button */}
                    <Card className="border-none shadow-lg bg-red-600 text-white overflow-hidden rounded-2xl">
                        <CardContent className="p-0">
                            <button className="w-full p-5 flex items-center justify-between hover:bg-red-700 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="bg-white/20 p-3 rounded-full">
                                        <ShieldAlert className="h-8 w-8 text-white animate-pulse" />
                                    </div>
                                    <div className="text-left">
                                        <h3 className="text-xl font-bold">Emergency SOS</h3>
                                        <p className="text-red-100 text-sm font-medium">Tap for immediate help</p>
                                    </div>
                                </div>
                                <ChevronRight className="h-6 w-6 text-red-200" />
                            </button>
                        </CardContent>
                    </Card>

                    {/* Features List */}
                    {safetyFeatures.map((feature, index) => (
                        <Card key={index} className="border-none shadow-md rounded-2xl overflow-hidden hover:shadow-lg transition-shadow">
                            <CardContent className="flex items-center gap-4 p-5 bg-white">
                                <div className="h-12 w-12 rounded-full bg-yellow-50 flex items-center justify-center flex-shrink-0">
                                    <feature.icon className="h-6 w-6 text-[#F9C935]" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-base font-bold text-slate-800">{feature.title}</h3>
                                    <p className="text-slate-500 text-xs mt-0.5 leading-snug">{feature.description}</p>
                                </div>
                                <Button variant="ghost" size="sm" className="font-bold text-[#F9C935] hover:text-black hover:bg-yellow-50">
                                    {feature.action}
                                </Button>
                            </CardContent>
                        </Card>
                    ))}

                    <p className="text-center text-xs text-slate-400 pt-6 px-8 leading-relaxed">
                        In case of emergency, you can also dial <strong>112</strong> (National Emergency Number) directly from your phone.
                    </p>
                </div>
            </div>
        </Layout>
    );
}
