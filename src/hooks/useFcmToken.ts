'use client';

import { useEffect, useState } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import { useMessaging } from '@/firebase/provider';
import { firebaseConfig } from '@/firebase/config';

export const useFcmToken = () => {
    const [token, setToken] = useState<string | null>(null);
    const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
    const messaging = useMessaging();

    useEffect(() => {
        const retrieveToken = async () => {
            try {
                if (typeof window !== 'undefined' && 'serviceWorker' in navigator && messaging) {
                    const permission = await Notification.requestPermission();
                    setNotificationPermission(permission);

                    if (permission === 'granted') {
                        // Register service worker if not already registered (though it should be by default if in public)
                        // But we can also rely on Firebase to use the default one
                        const currentToken = await getToken(messaging, {
                            vapidKey: 'YOUR_VAPID_KEY_HERE' // <--- REPLACE THIS WITH YOUR GENERATED KEY
                        });

                        // If getToken fails effectively without vapidKey, we might need to ask the user.
                        // Let's try to get it without validKey first, it might throw.
                        // According to docs: "If you have not yet generated a key pair, you generally must do so in the Firebase console."

                        if (currentToken) {
                            setToken(currentToken);
                            console.log('FCM Token:', currentToken);
                            // Send this token to your server...
                        } else {
                            console.log('No registration token available. Request permission to generate one.');
                        }
                    }
                }
            } catch (error) {
                console.log('An error occurred while retrieving token:', error);
            }
        };

        retrieveToken();
    }, [messaging]);

    useEffect(() => {
        if (typeof window !== 'undefined' && 'serviceWorker' in navigator && messaging) {
            const unsubscribe = onMessage(messaging, (payload) => {
                console.log('Foreground message received:', payload);
                // You can show a toast or custom UI here
                // The browser notification only shows automatically in background
            });
            return () => unsubscribe();
        }
    }, [messaging]);

    return { token, notificationPermission };
};
