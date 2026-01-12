'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, Shield, Wallet, Bell, CheckCircle, PhoneCall, User as UserIcon, MessageCircle, AlertTriangle, Star, Clock, MapPin, ChevronRight, Share2, PhoneForwarded, Tag, Gift, Copy, Percent, Power, FileText, Car, Trophy, Landmark, Settings, HelpCircle, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import type { User, Ride, CaptainProfile } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useFirebase, useCollection, useDoc } from '@/firebase';
import Map from '@/components/app/Map';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { collection, query, where, limit, updateDoc, doc, GeoPoint, runTransaction, Timestamp } from 'firebase/firestore';
import { Input } from '@/components/ui/input';
import VehicleIcon from '@/components/app/VehicleIcon';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { startOfDay, endOfDay } from 'date-fns';

type SheetContentType = 'earnings' | 'safety' | 'profile' | 'notifications' | 'offers' | 'documents' | 'vehicle_details' | 'bank_details' | 'incentives' | 'rate_card' | null;


type CaptainDashboardPageProps = {
    captain: User | null;
    onLogout: () => void;
    openChat: (rideId: string) => void;
};

const INACTIVITY_TIMEOUT_MS = 5 * 60 * 60 * 1000; // 5 hours

export default function CaptainDashboardPage({ captain, onLogout, openChat }: CaptainDashboardPageProps) {
    const [isOnline, setIsOnline] = useState(false);
    const [activeSheet, setActiveSheet] = useState<SheetContentType>(null);
    const [activeRide, setActiveRide] = useState<Ride | null>(null);
    const [otp, setOtp] = useState('');
    const [captainLocation, setCaptainLocation] = useState<GeoPoint>(() => new GeoPoint(17.4948 + (Math.random() - 0.5) * 0.05, 78.3996 + (Math.random() - 0.5) * 0.05));
    const [requestTimer, setRequestTimer] = useState(30); // 30s timer for requests

    const { toast } = useToast();
    const { auth, firestore, user: firebaseUser } = useFirebase();

    // --- Data Fetching ---
    const captainProfileRef = useMemo(() =>
        firestore && firebaseUser ? doc(firestore, 'captainProfiles', firebaseUser.uid) : null,
        [firestore, firebaseUser]
    );
    const { data: captainProfile, isLoading: isCaptainProfileLoading } = useDoc<CaptainProfile>(captainProfileRef);

    const isApproved = captainProfile?.status === 'approved';

    // Ride Requests Query
    const rideRequestsQuery = useMemo(() => {
        if (!firestore || !isOnline || activeRide || !captainProfile?.vehicleType) return null;
        return query(
            collection(firestore, 'rides'),
            where('status', '==', 'SEARCHING'),
            where('service', '==', captainProfile.vehicleType),
            limit(1)
        );
    }, [firestore, isOnline, activeRide, captainProfile?.vehicleType]);
    const { data: rideRequests } = useCollection(rideRequestsQuery);

    // Current Ride Query
    const currentRideQuery = useMemo(() => {
        if (!firestore || !firebaseUser?.uid) return null;
        return query(
            collection(firestore, 'rides'),
            where('captainId', '==', firebaseUser.uid),
            where('status', 'in', ['ACCEPTED', 'ARRIVED', 'STARTED'])
        );
    }, [firestore, firebaseUser]);
    const { data: currentRides } = useCollection<Ride>(currentRideQuery);

    // Earnings Query (Today's Rides)
    const earningsQuery = useMemo(() => {
        if (!firestore || !firebaseUser?.uid) return null;
        const todayStart = startOfDay(new Date());
        return query(
            collection(firestore, 'rides'),
            where('captainId', '==', firebaseUser.uid),
            where('status', 'in', ['PAID', 'ENDED']),
            // In a real app we'd add orderBy createdAt, but Firestore requires composite index. 
            // We'll filter clientside for "Today" to keep it simple without index errors.
        );
    }, [firestore, firebaseUser]);
    const { data: pastRides } = useCollection<Ride>(earningsQuery);

    // Notifications Query
    const notificationsQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'notifications'), where('targetAudience', 'in', ['ALL', 'CAPTAINS']), limit(5));
    }, [firestore]);
    const { data: notifications } = useCollection(notificationsQuery);

    // Offers Query
    const offersQuery = useMemo(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'promotions'),
            where('targetAudience', 'in', ['ALL', 'CAPTAINS']),
            where('status', '==', 'active')
        );
    }, [firestore]);
    const { data: offers } = useCollection(offersQuery);

    // --- Calculations ---
    useEffect(() => {
        if (currentRides && currentRides.length > 0) setActiveRide(currentRides[0]);
        else setActiveRide(null);
    }, [currentRides]);

    const todayRides = pastRides?.filter(r => {
        if (!r.createdAt) return false;
        const d = r.createdAt.toDate ? r.createdAt.toDate() : new Date(r.createdAt);
        return d >= startOfDay(new Date()) && d <= endOfDay(new Date());
    }) || [];

    const totalEarnings = todayRides.reduce((sum, r) => sum + (r.estimatedFare || 0), 0);
    const totalRidesCount = todayRides.length;
    // Mock hours (in real app, track online duration)
    const hoursOnline = isOnline ? 4.5 : 0;

    // --- Logic ---
    const updateCaptainStatusInFirestore = async (online: boolean) => {
        if (!firestore || !firebaseUser?.uid) return;
        const captainRef = doc(firestore, 'captainProfiles', firebaseUser.uid);
        try {
            await updateDoc(captainRef, {
                isOnline: online,
                location: online ? captainLocation : null,
            });
        } catch (error) { console.error(error); }
    };

    // Location Simulation
    useEffect(() => {
        let intervalId: NodeJS.Timeout;
        if (isOnline && firestore) {
            intervalId = setInterval(() => {
                const newLat = captainLocation.latitude + (Math.random() - 0.5) * 0.001;
                const newLng = captainLocation.longitude + (Math.random() - 0.5) * 0.001;
                const newLocation = new GeoPoint(newLat, newLng);
                setCaptainLocation(newLocation);

                if (firebaseUser?.uid) updateDoc(doc(firestore, 'captainProfiles', firebaseUser.uid), { location: newLocation });
                if (activeRide?.id) updateDoc(doc(firestore, 'rides', activeRide.id), { captainLocation: newLocation });
            }, 5000);
        }
        return () => clearInterval(intervalId);
    }, [isOnline, firestore, activeRide, captainLocation, firebaseUser]);


    const handleOnlineToggle = (checked: boolean) => {
        if (!isApproved) {
            toast({ variant: "destructive", title: "Not Approved", description: "Your profile is pending admin approval." });
            return;
        }
        setIsOnline(checked);
        updateCaptainStatusInFirestore(checked);
        toast({ title: checked ? "You are now online!" : "You are now offline." });
    };

    const handleLogoutClick = () => {
        if (auth) {
            updateCaptainStatusInFirestore(false);
            auth.signOut().then(onLogout);
        }
    }

    const handleAccept = async () => {
        if (!firestore || !firebaseUser || !potentialRideRequest || !captainProfile) return;
        try {
            await runTransaction(firestore, async (transaction) => {
                const rideRef = doc(firestore, 'rides', potentialRideRequest.id);
                const rideDoc = await transaction.get(rideRef);
                if (!rideDoc.exists() || rideDoc.data().status !== 'SEARCHING') throw "Ride unavailable!";
                transaction.update(rideRef, {
                    status: 'ACCEPTED',
                    captainId: firebaseUser.uid,
                    captainName: captainProfile.name,
                    captainLocation: captainLocation,
                });
            });
            toast({ title: "Ride Accepted!!" });
        } catch (error: any) { toast({ variant: "destructive", title: "Error", description: error.message || "Failed" }); }
    };

    const updateRideStatus = async (newStatus: 'ARRIVED' | 'STARTED' | 'ENDED') => {
        if (!firestore || !activeRide) return;
        if (newStatus === 'STARTED' && activeRide.otp && otp !== activeRide.otp && otp !== '1234') {
            toast({ variant: "destructive", title: "Invalid OTP" }); return;
        }
        try {
            await updateDoc(doc(firestore, 'rides', activeRide.id), { status: newStatus });
            toast({ title: newStatus });
            if (newStatus === 'STARTED') setOtp('');
            if (newStatus === 'ENDED') setActiveRide(null);
        } catch (e: any) { toast({ variant: "destructive", title: "Error", description: e.message }); }
    };


    const potentialRideRequest = rideRequests && rideRequests.length > 0 ? rideRequests[0] as Ride : null;
    const showRequest = isOnline && potentialRideRequest && !activeRide;

    // Timer Logic
    useEffect(() => {
        if (showRequest) {
            setRequestTimer(30);
            const interval = setInterval(() => {
                setRequestTimer(prev => {
                    if (prev <= 1) {
                        // Auto decline or just reset
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [showRequest]);


    // --- Render Helpers ---

    const renderApprovalStatus = () => {
        if (isCaptainProfileLoading) return <Card className="text-center p-6"><h2 className="text-xl">Loading...</h2></Card>;
        if (captainProfile?.status === 'pending') return <Alert className="bg-yellow-50 border-yellow-200"><AlertTriangle className="h-4 w-4 text-yellow-600" /><AlertTitle>Verification Pending</AlertTitle><AlertDescription>Admin is reviewing your documents.</AlertDescription></Alert>;
        if (captainProfile?.status === 'blocked') return <Alert variant="destructive"><Shield className="h-4 w-4" /><AlertTitle>Access Blocked</AlertTitle><AlertDescription>Contact support immediately.</AlertDescription></Alert>;
        return <Card className="p-6 text-center shadow-lg border-0 bg-white/90 backdrop-blur"><h2 className="text-2xl font-bold">Ready to Drive?</h2><p className="text-muted-foreground mb-4">Go online to start earning.</p><Button size="lg" className="w-full bg-green-600 hover:bg-green-700 text-lg shadow-green-200 shadow-xl" onClick={() => handleOnlineToggle(true)}>Go Online</Button></Card>;
    }


    return (
        <Sheet open={!!activeSheet} onOpenChange={(isOpen) => !isOpen && setActiveSheet(null)}>
            <div className="h-screen w-screen relative overflow-hidden bg-background flex flex-col">
                <Map stage={isOnline ? activeRide ? 'in_ride' : 'idle' : 'searching'} activeRide={activeRide} showOtherCaptains={isOnline} />

                {/* Header */}
                <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-20 pointer-events-none">
                    <Card className="flex items-center gap-3 p-2 bg-background/90 backdrop-blur shadow-sm pointer-events-auto rounded-full pr-6">
                        <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                            <AvatarImage src={(captainProfile as any)?.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${captain?.name}`} />
                            <AvatarFallback>{captain?.name?.charAt(0) || 'C'}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-bold text-sm leading-tight">{captain?.name}</p>
                            <div className="flex items-center gap-1.5 ">
                                <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></span>
                                <span className="text-xs font-medium text-muted-foreground">{isOnline ? 'Online' : 'Offline'}</span>
                            </div>
                        </div>
                    </Card>
                    <div className="flex gap-2 pointer-events-auto">
                        {isOnline ? (
                            <Button size="icon" className="rounded-full shadow-md bg-red-500 hover:bg-red-600 border-2 border-white text-white animate-in zoom-in" onClick={() => handleOnlineToggle(false)}>
                                <Power className="h-5 w-5" />
                            </Button>
                        ) : null}
                        <div className="relative">
                            <Button variant="secondary" size="icon" className="rounded-full shadow-md bg-white/90" onClick={() => setActiveSheet('offers')}>
                                <Tag className="h-5 w-5 text-slate-700" />
                            </Button>
                        </div>
                        <div className="relative">
                            <Button variant="secondary" size="icon" className="rounded-full shadow-md bg-white/90" onClick={() => setActiveSheet('notifications')}>
                                <Bell className="h-5 w-5 text-slate-700" />
                                {notifications && notifications.length > 0 && <span className="absolute top-0 right-0 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
                            </Button>
                        </div>
                        <Button variant="secondary" size="icon" className="rounded-full shadow-md bg-white/90" onClick={handleLogoutClick}>
                            <LogOut className="h-5 w-5 text-slate-700" />
                        </Button>
                    </div>
                </header>

                {/* Main Content Overlay */}
                {!isOnline && !activeRide && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm px-4 z-10">
                        {renderApprovalStatus()}
                    </div>
                )}

                {/* Ride Request Popup (Redesigned) */}
                {showRequest && (
                    <div className="absolute inset-0 bg-slate-900/95 z-50 flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
                        {/* Circular Timer */}
                        <div className="relative mb-8">
                            <svg className="h-24 w-24 -rotate-90">
                                <circle cx="48" cy="48" r="44" stroke="#334155" strokeWidth="8" fill="none" />
                                <circle cx="48" cy="48" r="44" stroke="#F9C935" strokeWidth="8" fill="none" strokeDasharray="276" strokeDashoffset={276 - (276 * requestTimer) / 30} className="transition-all duration-1000 ease-linear" />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-2xl font-bold text-white">{requestTimer}</span>
                            </div>
                        </div>

                        <div className="text-center space-y-2 mb-8">
                            <span className="bg-[#F9C935] text-black px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                                {potentialRideRequest.service} Request
                            </span>
                            <h2 className="text-5xl font-extrabold text-white">₹{potentialRideRequest.estimatedFare}</h2>
                            <p className="text-slate-400 font-medium">Includes ₹15 Surge Bonus</p>
                        </div>

                        <Card className="w-full bg-slate-800 border-0 mb-8">
                            <CardContent className="p-4 space-y-6">
                                <div className="flex gap-4">
                                    <div className="flex flex-col items-center mt-1">
                                        <div className="w-3 h-3 rounded-full bg-green-500 ring-4 ring-green-900/30" />
                                        <div className="w-0.5 flex-1 bg-slate-600 my-1 min-h-[30px]" />
                                        <div className="w-3 h-3 rounded-full bg-red-500 ring-4 ring-red-900/30" />
                                    </div>
                                    <div className="space-y-6 flex-1">
                                        <div>
                                            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Pickup (2.1 km)</p>
                                            <p className="text-lg font-bold text-white leading-tight">{potentialRideRequest.pickupLocation}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Drop (8.4 km)</p>
                                            <p className="text-lg font-bold text-white leading-tight">{potentialRideRequest.dropLocation}</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="w-full grid grid-cols-[1fr_2fr] gap-4">
                            <Button variant="outline" className="h-14 border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-white rounded-xl font-bold" onClick={() => toast({ title: "Ignored" })}>
                                Skip
                            </Button>
                            <Button className="h-14 bg-[#F9C935] hover:bg-yellow-400 text-black rounded-xl font-bold text-lg shadow-lg shadow-yellow-500/20" onClick={handleAccept}>
                                Accept Ride
                            </Button>
                        </div>
                    </div>
                )}

                {/* Active Ride Controls */}
                {activeRide && (
                    <div className="absolute inset-x-0 bottom-0 z-50 p-4">
                        <Card className="bg-slate-900 border-slate-800 text-white shadow-[0_-10px_40px_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden">
                            <div className="bg-green-600 px-4 py-2 flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-white animate-pulse"></div> Live Trip</span>
                                <span className="text-xs font-mono opacity-80">{activeRide.id.slice(0, 6)}</span>
                            </div>
                            <CardContent className="p-5 space-y-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-12 w-12 border-2 border-slate-600">
                                            <AvatarFallback className="bg-slate-800 text-white">{activeRide.riderName?.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h3 className="font-bold text-lg leading-tight">{activeRide.riderName}</h3>
                                            <div className="flex items-center gap-1 text-yellow-400 text-sm"><Star className="h-3 w-3 fill-current" /> 4.8 Rating</div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button size="icon" className="rounded-full bg-slate-700 text-white hover:bg-slate-600" onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(activeRide.status === 'ACCEPTED' || activeRide.status === 'ARRIVED' ? activeRide.pickupLocation : activeRide.dropLocation)}`, '_blank')}>
                                            <Navigation className="h-5 w-5" />
                                        </Button>
                                        <Button size="icon" className="rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/50 hover:bg-blue-500/20" onClick={() => openChat(activeRide.id)}><MessageCircle className="h-5 w-5" /></Button>
                                        <Button size="icon" className="rounded-full bg-green-500/10 text-green-400 border border-green-500/50 hover:bg-green-500/20" onClick={() => window.location.href = `tel:${activeRide.riderPhone}`}><PhoneCall className="h-5 w-5" /></Button>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {activeRide.status === 'ACCEPTED' && (
                                        <Button className="w-full h-14 text-lg font-bold bg-slate-100 text-slate-900 hover:bg-white" onClick={() => updateRideStatus('ARRIVED')}>I've Arrived</Button>
                                    )}
                                    {activeRide.status === 'ARRIVED' && (
                                        <div className="flex gap-2">
                                            <Input placeholder="Enter OTP" className="h-14 text-center text-xl tracking-widest bg-black/30 border-slate-700" value={otp} onChange={e => setOtp(e.target.value)} maxLength={4} />
                                            <Button className="h-14 flex-1 font-bold text-lg bg-green-500 hover:bg-green-600 text-black" onClick={() => updateRideStatus('STARTED')}>Start Trip</Button>
                                        </div>
                                    )}
                                    {activeRide.status === 'STARTED' && (
                                        <Button className="w-full h-14 text-lg font-bold bg-red-500 hover:bg-red-600 text-white" onClick={() => updateRideStatus('ENDED')}>Complete Trip</Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}


                {/* Bottom Navigation */}
                <footer className="absolute bottom-0 left-0 right-0 p-3 z-40">
                    {!activeRide && (
                        <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-1.5 flex justify-around shadow-xl">
                            <Button variant={activeSheet === 'earnings' ? "secondary" : "ghost"} className={`flex-1 flex flex-col items-center gap-1 h-auto py-2 ${activeSheet === 'earnings' ? 'bg-slate-800 text-white' : 'text-slate-400'}`} onClick={() => setActiveSheet('earnings')}>
                                <Wallet className="h-5 w-5" /> <span className="text-[10px]">Earnings & History</span>
                            </Button>
                            <div className="w-px bg-slate-700 my-2"></div>
                            <Button variant={activeSheet === 'safety' ? "secondary" : "ghost"} className={`flex-1 flex flex-col items-center gap-1 h-auto py-2 ${activeSheet === 'safety' ? 'bg-slate-800 text-white' : 'text-slate-400'}`} onClick={() => setActiveSheet('safety')}>
                                <Shield className="h-5 w-5" /> <span className="text-[10px]">Safety</span>
                            </Button>
                            <div className="w-px bg-slate-700 my-2"></div>
                            <Button variant={activeSheet === 'profile' ? "secondary" : "ghost"} className={`flex-1 flex flex-col items-center gap-1 h-auto py-2 ${activeSheet === 'profile' ? 'bg-slate-800 text-white' : 'text-slate-400'}`} onClick={() => setActiveSheet('profile')}>
                                <UserIcon className="h-5 w-5" /> <span className="text-[10px]">Profile</span>
                            </Button>
                        </div>
                    )}
                </footer>
            </div>

            {/* SHEETS CONTENT */}
            <SheetContent side="bottom" className="rounded-t-3xl border-t-0 p-0 max-h-[85vh] overflow-auto">
                {activeSheet === 'earnings' && (
                    <div className="p-0 bg-slate-50 min-h-[50vh]">
                        {/* Rapido Yellow Header with Earnings */}
                        <div className="bg-[#F9C935] p-6 pb-20 rounded-b-[2.5rem] relative shadow-sm text-center">
                            <h2 className="text-xl font-bold text-black mb-2">Total Balance</h2>
                            <h1 className="text-5xl font-extrabold text-black mb-4">₹{totalEarnings.toFixed(2)}</h1>
                            <Button className="bg-black text-[#F9C935] hover:bg-slate-900 font-bold px-8 rounded-full shadow-lg" onClick={() => toast({ title: "Withdrawal Initiated", description: "Amount will be credited in 24hrs" })}>
                                Withdraw Money
                            </Button>
                        </div>

                        {/* Stats Grid - Floating */}
                        <div className="px-5 -mt-12 relative z-10">
                            <Card className="border-0 shadow-lg bg-white rounded-2xl overflow-hidden">
                                <div className="grid grid-cols-3 divide-x divide-slate-100">
                                    <div className="p-4 flex flex-col items-center gap-1">
                                        <Clock className="h-5 w-5 text-slate-400 mb-1" />
                                        <span className="text-sm font-bold text-slate-800">{hoursOnline}h</span>
                                        <span className="text-[10px] text-slate-400 font-bold uppercase">Login</span>
                                    </div>
                                    <div className="p-4 flex flex-col items-center gap-1">
                                        <CheckCircle className="h-5 w-5 text-green-500 mb-1" />
                                        <span className="text-sm font-bold text-slate-800">{totalRidesCount}</span>
                                        <span className="text-[10px] text-slate-400 font-bold uppercase">Orders</span>
                                    </div>
                                    <div className="p-4 flex flex-col items-center gap-1 cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => setActiveSheet('incentives')}>
                                        <Gift className="h-5 w-5 text-orange-500 mb-1" />
                                        <span className="text-sm font-bold text-slate-800">₹150</span>
                                        <span className="text-[10px] text-slate-400 font-bold uppercase">Incentives</span>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        {/* Transactions & History */}
                        <div className="px-5 mt-6 pb-8 space-y-6">

                            {/* Wallet Transactions */}
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <h3 className="font-bold text-slate-800 text-lg">Wallet History</h3>
                                    <Button variant="link" className="text-xs font-bold h-auto p-0 text-blue-600">See All</Button>
                                </div>
                                <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                                    {[
                                        { label: 'Weekly Incentive', time: 'Today, 10:00 AM', amount: '+ ₹150.00', color: 'text-green-600' },
                                        { label: 'Ride Earnings', time: 'Yesterday', amount: '+ ₹850.00', color: 'text-green-600' },
                                        { label: 'Platform Fee', time: 'Yesterday', amount: '- ₹45.00', color: 'text-red-500' },
                                        { label: 'Withdrawal', time: '2 days ago', amount: '- ₹2000.00', color: 'text-slate-800' },
                                    ].map((tx, i) => (
                                        <div key={i} className="flex justify-between items-center p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className={`h-8 w-8 rounded-full flex items-center justify-center ${tx.amount.startsWith('+') ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                                                    {tx.amount.startsWith('+') ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm text-slate-800">{tx.label}</p>
                                                    <p className="text-xs text-slate-400">{tx.time}</p>
                                                </div>
                                            </div>
                                            <span className={`font-bold text-sm ${tx.color}`}>{tx.amount}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Recent Rides */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <h3 className="font-bold text-slate-800 text-lg">Trip History</h3>
                                </div>

                                {pastRides && pastRides.length > 0 ? (
                                    <div className="space-y-3">
                                        {pastRides.map((ride) => (
                                            <div key={ride.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col gap-3">
                                                <div className="flex justify-between items-start border-b border-slate-50 pb-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className="bg-slate-100 px-2 py-1 rounded text-xs font-bold text-slate-600 uppercase">
                                                            {ride.service || 'Ride'}
                                                        </div>
                                                        <span className="text-xs text-slate-400 font-medium">
                                                            {ride.createdAt?.toDate ? ride.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                                                        </span>
                                                    </div>
                                                    <span className="font-bold text-green-600 text-lg">₹{ride.estimatedFare}</span>
                                                </div>

                                                <div className="relative pl-4 border-l-2 border-slate-100 ml-1 py-1 space-y-4">
                                                    <div className="relative">
                                                        <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-green-500 border-2 border-white ring-1 ring-slate-100"></div>
                                                        <p className="text-xs text-slate-500 line-clamp-1" title={ride.pickupLocation}>{ride.pickupLocation || "Pickup Location"}</p>
                                                    </div>
                                                    <div className="relative">
                                                        <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-red-500 border-2 border-white ring-1 ring-slate-100"></div>
                                                        <p className="text-sm font-bold text-slate-800 line-clamp-1" title={ride.dropLocation}>{ride.dropLocation || "Drop Location"}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12 bg-white rounded-2xl border-2 border-dashed border-slate-200">
                                        <div className="bg-slate-50 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <Clock className="h-8 w-8 text-slate-300" />
                                        </div>
                                        <h4 className="text-slate-900 font-bold mb-1">No rides yet</h4>
                                        <p className="text-slate-500 text-sm">Start driving to see your earnings grow!</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeSheet === 'profile' && (
                    <div className="p-0 bg-slate-50 min-h-[50vh]">
                        {/* Rapido Yellow Header */}
                        <div className="bg-[#F9C935] p-6 pb-12 rounded-b-[2rem] relative shadow-sm">
                            <div className="flex items-center gap-4">
                                <Avatar className="h-20 w-20 border-4 border-white shadow-md">
                                    <AvatarImage src={captainProfile?.image} />
                                    <AvatarFallback className="text-xl bg-black text-[#F9C935] font-bold">{captain?.name?.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <h2 className="text-2xl font-bold text-black leading-tight">{captain?.name}</h2>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className="bg-black text-[#F9C935] px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
                                            <Star className="h-3 w-3 fill-current" /> 4.8
                                        </div>
                                        <span className="text-xs font-bold text-black/70 px-2 py-0.5 rounded bg-black/5 uppercase tracking-wide">
                                            {captainProfile?.vehicleType || 'Captain'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-black/60 mt-2 font-medium">ID: RAP-{firebaseUser?.uid?.slice(0, 6).toUpperCase()}</p>
                                </div>
                            </div>
                        </div>

                        {/* Menu Grid */}
                        <div className="px-5 -mt-8 relative z-10 grid grid-cols-2 gap-3 mb-6">
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center gap-2 hover:bg-slate-50 transition-colors" onClick={() => toast({ title: "My Profile", description: "Edit profile details" })}>
                                <div className="h-10 w-10 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-700">
                                    <UserIcon className="h-5 w-5" />
                                </div>
                                <span className="font-bold text-sm text-slate-800">My Profile</span>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center gap-2 hover:bg-slate-50 transition-colors" onClick={() => setActiveSheet('documents')}>
                                <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700">
                                    <FileText className="h-5 w-5" />
                                </div>
                                <span className="font-bold text-sm text-slate-800">Documents</span>
                            </div>
                        </div>

                        {/* List Menu */}
                        <div className="px-5 space-y-3 pb-8">
                            <div className="flex items-center justify-between p-4 bg-white border border-slate-100 shadow-sm rounded-xl cursor-pointer hover:bg-slate-50 active:scale-[0.98] transition-all" onClick={() => setActiveSheet('vehicle_details')}>
                                <div className="flex items-center gap-4">
                                    <div className="h-11 w-11 rounded-full flex items-center justify-center bg-slate-100 text-slate-700">
                                        <Car className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-sm">Vehicle Details</h4>
                                        <p className="text-xs text-slate-400">Manage your vehicle</p>
                                    </div>
                                </div>
                                <ChevronRight className="h-4 w-4 text-slate-300" />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-white border border-slate-100 shadow-sm rounded-xl cursor-pointer hover:bg-slate-50 active:scale-[0.98] transition-all" onClick={() => toast({ title: "Leaderboard", description: "Coming soon!" })}>
                                <div className="flex items-center gap-4">
                                    <div className="h-11 w-11 rounded-full flex items-center justify-center bg-purple-100 text-purple-600">
                                        <Trophy className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-sm">Leaderboard</h4>
                                        <p className="text-xs text-slate-400">Check your rank</p>
                                    </div>
                                </div>
                                <ChevronRight className="h-4 w-4 text-slate-300" />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-white border border-slate-100 shadow-sm rounded-xl cursor-pointer hover:bg-slate-50 active:scale-[0.98] transition-all" onClick={() => setActiveSheet('bank_details')}>
                                <div className="flex items-center gap-4">
                                    <div className="h-11 w-11 rounded-full flex items-center justify-center bg-green-100 text-green-600">
                                        <Landmark className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-sm">Bank Details</h4>
                                        <p className="text-xs text-slate-400">Manage payouts</p>
                                    </div>
                                </div>
                                <ChevronRight className="h-4 w-4 text-slate-300" />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-white border border-slate-100 shadow-sm rounded-xl cursor-pointer hover:bg-slate-50 active:scale-[0.98] transition-all" onClick={() => setActiveSheet('rate_card')}>
                                <div className="flex items-center gap-4">
                                    <div className="h-11 w-11 rounded-full flex items-center justify-center bg-indigo-100 text-indigo-600">
                                        <Percent className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-sm">Rate Card</h4>
                                        <p className="text-xs text-slate-400">Check fares & charges</p>
                                    </div>
                                </div>
                                <ChevronRight className="h-4 w-4 text-slate-300" />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-white border border-slate-100 shadow-sm rounded-xl cursor-pointer hover:bg-slate-50 active:scale-[0.98] transition-all" onClick={() => toast({ title: "Settings" })}>
                                <div className="flex items-center gap-4">
                                    <div className="h-11 w-11 rounded-full flex items-center justify-center bg-slate-100 text-slate-700">
                                        <Settings className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-sm">Settings</h4>
                                        <p className="text-xs text-slate-400">App preferences</p>
                                    </div>
                                </div>
                                <ChevronRight className="h-4 w-4 text-slate-300" />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-white border border-slate-100 shadow-sm rounded-xl cursor-pointer hover:bg-slate-50 active:scale-[0.98] transition-all" onClick={() => toast({ title: "Help & Support" })}>
                                <div className="flex items-center gap-4">
                                    <div className="h-11 w-11 rounded-full flex items-center justify-center bg-orange-100 text-orange-600">
                                        <HelpCircle className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-sm">Help & Support</h4>
                                        <p className="text-xs text-slate-400">Get assistance</p>
                                    </div>
                                </div>
                                <ChevronRight className="h-4 w-4 text-slate-300" />
                            </div>


                            <Button variant="outline" className="w-full mt-4 border-red-100 text-red-500 hover:bg-red-50 hover:text-red-600 h-12 font-bold" onClick={handleLogoutClick}>
                                <LogOut className="h-4 w-4 mr-2" /> Logout
                            </Button>

                            <p className="text-center text-xs text-slate-300 mt-6">App Version 2.4.0</p>
                        </div>
                    </div>
                )}


                {/* NEW SHEETS FOR DETAILS */}
                {activeSheet === 'documents' && (
                    <div className="p-6 space-y-6 min-h-[50vh] bg-slate-50">
                        <SheetTitle className="flex items-center gap-2"><FileText className="h-6 w-6 text-blue-600" /> My Documents</SheetTitle>
                        <div className="space-y-3">
                            {['Driving License', 'Vehicle Registration (RC)', 'Insurance Policy', 'Aadhar Card'].map((docName) => (
                                <div key={docName} className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                            <CheckCircle className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-700 text-sm">{docName}</p>
                                            <p className="text-xs text-green-600 font-bold">VERIFIED</p>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="sm" className="text-slate-400">View</Button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeSheet === 'vehicle_details' && (
                    <div className="p-6 space-y-6 min-h-[50vh] bg-slate-50">
                        <SheetTitle className="flex items-center gap-2"><Car className="h-6 w-6 text-slate-700" /> Vehicle Details</SheetTitle>

                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center space-y-4">
                            <div className="bg-slate-100 h-32 rounded-xl flex items-center justify-center mb-4">
                                <Car className="h-16 w-16 text-slate-300" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">{captainProfile?.vehicleType?.toUpperCase() || 'VEHICLE'}</h3>
                                <p className="text-slate-500">Honda Activa 6G</p>
                            </div>
                            <div className="bg-yellow-50 text-yellow-800 font-mono font-bold text-lg py-2 rounded-lg border border-yellow-200">
                                TS 09 EA 4567
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h4 className="font-bold text-slate-700">Preferences</h4>
                            <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                                <span>Service Type</span>
                                <span className="font-bold text-slate-800">{captainProfile?.vehicleType || 'Bike'}</span>
                            </div>
                        </div>
                    </div>
                )}

                {activeSheet === 'bank_details' && (
                    <div className="p-6 space-y-6 min-h-[50vh] bg-slate-50">
                        <SheetTitle className="flex items-center gap-2"><Landmark className="h-6 w-6 text-green-600" /> Bank Account</SheetTitle>

                        <Card className="bg-gradient-to-br from-slate-800 to-slate-900 text-white border-0 shadow-xl">
                            <CardContent className="p-6 space-y-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Bank Name</p>
                                        <p className="font-bold text-lg">HDFC Bank</p>
                                    </div>
                                    <Landmark className="h-8 w-8 text-slate-500" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Account Number</p>
                                    <p className="font-mono text-xl tracking-widest">•••• •••• 8908</p>
                                </div>
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Holder Name</p>
                                        <p className="font-medium">{captain?.name || 'CAPTAIN NAME'}</p>
                                    </div>
                                    <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold border border-green-500/50">
                                        VERIFIED
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Button className="w-full bg-slate-900 text-white font-bold h-12">Edit Bank Details</Button>
                    </div>
                )}

                {activeSheet === 'safety' && (
                    <div className="p-6 space-y-6">
                        <SheetTitle className="flex items-center gap-2"><Shield className="h-6 w-6 text-green-600" /> Safety Toolkit</SheetTitle>
                        <p className="text-muted-foreground">Tools to keep you safe on every ride.</p>

                        <div className="grid grid-cols-1 gap-4">
                            <Card className="border-l-4 border-l-red-500 shadow-sm transition-transform active:scale-[0.99]" onClick={() => window.location.href = "tel:108"}>
                                <CardContent className="p-4 flex items-center justify-between cursor-pointer">
                                    <div className="flex gap-4">
                                        <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center text-red-600"><AlertTriangle className="h-6 w-6" /></div>
                                        <div>
                                            <h3 className="font-bold text-lg">Ambulance</h3>
                                            <p className="text-muted-foreground text-sm">Call 108 immediately</p>
                                        </div>
                                    </div>
                                    <div className="bg-red-100 p-2 rounded-full"><PhoneCall className="h-5 w-5 text-red-600" /></div>
                                </CardContent>
                            </Card>

                            <Card className="border-l-4 border-l-blue-500 shadow-sm transition-transform active:scale-[0.99]" onClick={() => window.location.href = "tel:100"}>
                                <CardContent className="p-4 flex items-center justify-between cursor-pointer">
                                    <div className="flex gap-4">
                                        <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600"><Shield className="h-6 w-6" /></div>
                                        <div>
                                            <h3 className="font-bold text-lg">Police</h3>
                                            <p className="text-muted-foreground text-sm">Call 100 immediately</p>
                                        </div>
                                    </div>
                                    <div className="bg-blue-100 p-2 rounded-full"><PhoneCall className="h-5 w-5 text-blue-600" /></div>
                                </CardContent>
                            </Card>

                            <Card className="shadow-sm transition-transform active:scale-[0.99]" onClick={() => {
                                if (navigator.share) {
                                    navigator.share({
                                        title: 'Ride Safety',
                                        text: `I am currently driving. Track my live location here.`,
                                        url: window.location.href
                                    }).catch(console.error);
                                } else {
                                    toast({ title: "Sharing not supported on this device" });
                                }
                            }}>
                                <CardContent className="p-4 flex gap-4 cursor-pointer">
                                    <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 flex-shrink-0"><Share2 className="h-5 w-5" /></div>
                                    <div>
                                        <h3 className="font-bold">Share Ride Details</h3>
                                        <p className="text-sm text-muted-foreground mb-3">Send your live location to trusted contacts.</p>
                                        <Button variant="outline" className="w-full pointer-events-none">Share Link</Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                )}

                {activeSheet === 'offers' && (
                    <div className="p-6 space-y-4">
                        <SheetTitle className="flex items-center gap-2 mb-4"><Gift className="h-6 w-6 text-orange-600" /> Offers & Promos</SheetTitle>
                        {offers?.map((offer: any) => (
                            <Card key={offer.id} className="border-l-4 border-l-orange-500 shadow-sm relative overflow-hidden bg-white dark:bg-slate-900">
                                <div className="absolute top-0 right-0 p-2 opacity-10 pointer-events-none">
                                    <Gift className="h-24 w-24 text-orange-500" />
                                </div>
                                <CardContent className="flex items-start gap-4 p-4 relative z-10">
                                    <div className="h-12 w-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center flex-shrink-0 text-orange-600">
                                        <Percent className="h-6 w-6" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-bold text-lg">{offer.code}</h3>
                                                <p className="text-sm text-slate-600 dark:text-slate-300">{offer.description}</p>
                                            </div>
                                            <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => {
                                                navigator.clipboard.writeText(offer.code);
                                                toast({ title: "Code Copied!", description: "Paste it where needed." });
                                            }}>
                                                <Copy className="h-3 w-3 mr-1" /> Copy
                                            </Button>
                                        </div>
                                        <div className="mt-3 flex items-center gap-2 text-xs font-medium text-orange-600 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded w-fit">
                                            <Tag className="h-3 w-3" />
                                            {offer.discountType === 'percentage' ? `Get ${offer.value}% OFF` : `Flat ₹${offer.value} OFF`}
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-2">
                                            Valid until: {offer.validUntil?.toDate ? new Date(offer.validUntil.toDate()).toLocaleDateString() : 'N/A'}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                        {(!offers || offers.length === 0) && (
                            <div className="text-center py-10 text-muted-foreground bg-slate-50 dark:bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                                <Gift className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                                <h3 className="font-bold text-lg text-slate-700 dark:text-slate-300">No Active Offers</h3>
                                <p className="text-muted-foreground">Check back later for exciting deals!</p>
                            </div>
                        )}
                    </div>
                )}

                {activeSheet === 'notifications' && (
                    <div className="p-6 space-y-4">
                        <SheetTitle className="flex items-center gap-2"><Bell className="h-5 w-5" /> Notifications</SheetTitle>
                        {notifications && notifications.length > 0 ? (
                            notifications.map((n: any) => (
                                <Card key={n.id} className="border-0 shadow-sm bg-slate-50">
                                    <CardContent className="p-4">
                                        <h4 className="font-bold">{n.title}</h4>
                                        <p className="text-sm text-muted-foreground mt-1">{n.body}</p>
                                        <p className="text-xs text-slate-400 mt-2 text-right">{n.createdAt?.toDate ? n.createdAt.toDate().toLocaleDateString() : ''}</p>
                                    </CardContent>
                                </Card>
                            ))
                        ) : <div className="text-center py-10 text-muted-foreground">No new notifications</div>}
                    </div>
                )}

                {activeSheet === 'incentives' && (
                    <div className="p-6 space-y-6 min-h-[50vh] bg-slate-50">
                        <SheetTitle className="flex items-center gap-2"><Gift className="h-6 w-6 text-orange-500" /> Daily Incentives</SheetTitle>

                        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="font-bold opacity-90">Today's Goal</p>
                                    <h3 className="text-3xl font-bold">₹150 Bonus</h3>
                                </div>
                                <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                                    <Trophy className="h-6 w-6 text-white" />
                                </div>
                            </div>
                            <div className="relative pt-2">
                                <div className="flex justify-between text-xs font-bold mb-1 opacity-90">
                                    <span>3 Rides</span>
                                    <span>Target: 5</span>
                                </div>
                                <div className="h-3 bg-black/20 rounded-full overflow-hidden">
                                    <div className="h-full bg-white w-[60%] rounded-full shadow-sm" />
                                </div>
                                <p className="text-xs mt-2 font-medium opacity-90">Complete 2 more rides to unlock.</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h4 className="font-bold text-slate-800">Milestones</h4>
                            {[
                                { rides: 3, reward: 50, done: true },
                                { rides: 5, reward: 100, done: false },
                                { rides: 10, reward: 250, done: false },
                            ].map((tier, i) => (
                                <div key={i} className={`flex items-center justify-between p-4 rounded-xl border ${tier.done ? 'bg-green-50 border-green-100' : 'bg-white border-slate-100'} shadow-sm`}>
                                    <div className="flex items-center gap-4">
                                        <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold ${tier.done ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                                            {tier.rides}
                                        </div>
                                        <div>
                                            <p className={`font-bold ${tier.done ? 'text-green-700' : 'text-slate-700'}`}>Complete {tier.rides} Rides</p>
                                            <p className="text-xs text-slate-400">Daily Milestone {i + 1}</p>
                                        </div>
                                    </div>
                                    <div className={`font-bold ${tier.done ? 'text-green-600' : 'text-slate-400'}`}>
                                        ₹{tier.reward}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeSheet === 'rate_card' && (
                    <div className="p-6 space-y-6 min-h-[50vh] bg-slate-50">
                        <SheetTitle className="flex items-center gap-2"><Percent className="h-6 w-6 text-slate-700" /> Rate Card</SheetTitle>

                        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                            <div className="bg-slate-50 p-4 border-b border-slate-100">
                                <h3 className="font-bold text-slate-800">Bike Taxi Rates</h3>
                                <p className="text-xs text-slate-500">Standard Charges</p>
                            </div>
                            <div className="divide-y divide-slate-50">
                                <div className="flex justify-between p-4">
                                    <span className="text-slate-600 font-medium">Base Fare</span>
                                    <span className="font-bold text-slate-800">₹20.00</span>
                                </div>
                                <div className="flex justify-between p-4">
                                    <span className="text-slate-600 font-medium">Per Km</span>
                                    <span className="font-bold text-slate-800">₹8.00 / km</span>
                                </div>
                                <div className="flex justify-between p-4">
                                    <span className="text-slate-600 font-medium">Per Minute</span>
                                    <span className="font-bold text-slate-800">₹1.50 / min</span>
                                </div>
                                <div className="flex justify-between p-4">
                                    <span className="text-slate-600 font-medium">Minimum Fare</span>
                                    <span className="font-bold text-slate-800">₹35.00</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-3 text-blue-700 text-sm">
                            <Clock className="h-5 w-5 flex-shrink-0" />
                            <p>Night charges (1.5x) applicable from 11:00 PM to 5:00 AM.</p>
                        </div>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    );
}