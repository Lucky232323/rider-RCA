'use client';

import { useFcmToken } from '@/hooks/useFcmToken';
import { useEffect } from 'react';

export const NotificationListener = () => {
    const { token, notificationPermission } = useFcmToken();

    useEffect(() => {
        if (notificationPermission === 'granted' && token) {
            console.log('Detailed Notification Listener Active. Token:', token);
        }
    }, [token, notificationPermission]);

    return null; // This component doesn't render anything visible
};
