importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

const firebaseConfig = {
    apiKey: "AIzaSyBO75fcJvzNfkYGScZMCEg20SAfTg8N3os",
    authDomain: "rider-application-a354d.firebaseapp.com",
    projectId: "rider-application-a354d",
    storageBucket: "rider-application-a354d.firebasestorage.app",
    messagingSenderId: "93583326972",
    appId: "1:93583326972:web:9e97474c7ef34602506179",
    measurementId: "G-XFRSCK45LZ"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: '/favicon.ico'
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});
