'use client';
import { useState } from 'react';
import type { User, Screen, Ride, AppFeedback } from '@/lib/types';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useCollection } from '@/firebase/firestore/use-collection';
import { Star, MessageSquare, AlertCircle, CheckCircle2, Bug, Lightbulb } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

type AdminRatingsPageProps = {
  user: User | null;
  onLogout: () => void;
  navigateTo: (screen: Screen) => void;
  currentScreen: Screen;
};

// Mock App Feedback Data (since we might not have a collection yet)
const MOCK_FEEDBACK: AppFeedback[] = [
  {
    id: 'FB-1001',
    userId: 'USER-123',
    userName: 'Rahul Sharma',
    userPhone: '+91 9876543210',
    type: 'bug',
    subject: 'App crashes on Payment',
    description: 'Whenever I try to pay using UPI, the app crashes immediately. I am using Android 13.',
    status: 'new',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2) // 2 hours ago
  },
  {
    id: 'FB-1002',
    userId: 'USER-456',
    userName: 'Priya Verma',
    userPhone: '+91 9876543211',
    type: 'complaint',
    subject: 'Captain rude behavior',
    description: 'The captain was very rude and refused to drop me at the location.',
    status: 'reviewed',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24) // 1 day ago
  },
  {
    id: 'FB-1003',
    userId: 'USER-789',
    userName: 'Amit Kumar',
    userPhone: '+91 9876543212',
    type: 'suggestion',
    subject: 'Add Dark Mode',
    description: 'Please add a dark mode to the application. It is very bright at night.',
    status: 'resolved',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48) // 2 days ago
  }
];

export default function AdminRatingsPage({ user, onLogout, navigateTo, currentScreen }: AdminRatingsPageProps) {
  const { firestore } = useFirebase();
  const [activeTab, setActiveTab] = useState('ratings');

  // Fetch rides that have a rating
  const ridesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'rides'), orderBy('createdAt', 'desc'), limit(50));
  }, [firestore]);

  const { data: rides, isLoading } = useCollection<Ride>(ridesQuery);

  const ratedRides = rides?.filter(r => r.rating || (r.captain && r.captain.rating)) || [];

  const getFeedbackIcon = (type: string) => {
    switch (type) {
      case 'bug': return <Bug className="h-4 w-4 text-red-500" />;
      case 'suggestion': return <Lightbulb className="h-4 w-4 text-yellow-500" />;
      case 'complaint': return <AlertCircle className="h-4 w-4 text-orange-500" />;
      default: return <MessageSquare className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new': return <Badge variant="destructive">New</Badge>;
      case 'reviewed': return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Reviewed</Badge>;
      case 'resolved': return <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100">Resolved</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <AdminLayout user={user} onLogout={onLogout} navigateTo={navigateTo} currentScreen={currentScreen}>
      <div className="p-4 md:p-8 max-w-[1200px] mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Ratings & Feedback</h1>
        </div>

        <Tabs defaultValue="ratings" className="w-full" onValueChange={setActiveTab}>
          <TabsList className="grid w-full md:w-[400px] grid-cols-2 mb-8">
            <TabsTrigger value="ratings" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">Ride Ratings</TabsTrigger>
            <TabsTrigger value="feedback" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">App Feedback</TabsTrigger>
          </TabsList>

          <TabsContent value="ratings" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {isLoading && <p className="col-span-3 text-center py-8 text-muted-foreground animate-pulse">Loading reviews...</p>}

              {!isLoading && ratedRides.length === 0 && (
                <div className="col-span-3 flex flex-col items-center justify-center py-12 text-center bg-gray-50 dark:bg-gray-900/50 rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-800">
                  <div className="p-4 bg-white dark:bg-gray-800 rounded-full shadow-sm mb-4">
                    <Star className="h-8 w-8 text-yellow-500 fill-yellow-500" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No Ratings Yet</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto">
                    There are no rated rides in the recent history. Ratings will appear here once users provide feedback.
                  </p>
                </div>
              )}

              {ratedRides.map((ride) => (
                <Card key={ride.id} className="shadow-sm hover:shadow-md transition-all border-l-4 border-l-yellow-400 bg-white/50 backdrop-blur-sm">
                  <CardHeader className="flex flex-row items-center gap-3 space-y-0 pb-3">
                    <Avatar className="h-10 w-10 border">
                      <AvatarImage src={ride.captain?.image} alt={ride.captainName} />
                      <AvatarFallback className="bg-blue-100 text-blue-700">{ride.captainName?.charAt(0) || 'C'}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 overflow-hidden">
                      <h3 className="font-semibold text-sm truncate">{ride.captainName || 'Unknown Captain'}</h3>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <span className="truncate">Rider: {ride.riderName || 'Anonymous'}</span>
                      </div>
                    </div>
                    <div className="flex items-center bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 px-2.5 py-1 rounded-full text-sm font-bold shadow-sm">
                      {(ride.rating || ride.captain?.rating || 5).toFixed(1)} <Star className="h-3.5 w-3.5 ml-1 fill-yellow-500 text-yellow-500" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-gray-50 dark:bg-gray-800/80 p-3 rounded-lg text-sm text-gray-700 dark:text-gray-300 relative mt-1 italic">
                      <MessageSquare className="h-4 w-4 absolute -top-2 -left-2 text-blue-500 fill-blue-100 dark:fill-blue-900" />
                      "{ride.review || "Great ride, very smooth and fast!"}"
                    </div>
                    <div className="mt-4 flex justify-between items-center text-xs text-muted-foreground">
                      <span>{ride.createdAt?.toDate ? format(ride.createdAt.toDate(), 'PP') : 'Recently'}</span>
                      <span className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">#{ride.id.substring(0, 6)}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="feedback" className="space-y-4">
            <div className="grid gap-4">
              {MOCK_FEEDBACK.map((item) => (
                <Card key={item.id} className="cursor-pointer hover:bg-gray-50/50 transition-colors">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-gray-100 rounded-full">
                          {getFeedbackIcon(item.type)}
                        </div>
                        <div>
                          <CardTitle className="text-base font-semibold">{item.subject}</CardTitle>
                          <CardDescription className="text-xs">
                            ID: {item.id} • {format(item.createdAt, 'PP p')}
                          </CardDescription>
                        </div>
                      </div>
                      {getStatusBadge(item.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 bg-gray-50 p-3 rounded-md">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-[10px]">{item.userName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span>{item.userName} ({item.userPhone})</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
