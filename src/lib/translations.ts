export type Language = 'English' | 'Hindi' | 'Telugu' | 'Tamil';

export const translations = {
    English: {
        // SideMenu
        myRides: 'My Rides',
        payments: 'Payments',
        offers: 'Offers & Promos',
        notifications: 'Notifications',
        settings: 'Settings',
        safety: 'Safety',
        help: 'Help',
        logout: 'Logout',
        version: 'Version',

        // Home
        whereTo: 'Where do you want to go?',
        searchPlaceholder: 'Search "Metro Station"',
        bookRide: 'Book Ride',

        // Settings
        appLanguage: 'App Language',
        about: 'About',
        account: 'Account',
        deleteAccount: 'Delete Account',

        // Profile
        myProfile: 'My Profile',
        goldMember: 'Gold Member',
    },
    Hindi: {
        myRides: 'मेरी यात्राएँ',
        payments: 'भुगतान',
        offers: 'ऑफ़र और प्रोमो',
        notifications: 'सूचनाएं',
        settings: 'सेटिंग्स',
        safety: 'सुरक्षा',
        help: 'मदद',
        logout: 'लॉग आउट',
        version: 'संस्करण',

        whereTo: 'आप कहाँ जाना चाहते हैं?',
        searchPlaceholder: 'खोजें "मेट्रो स्टेशन"',
        bookRide: 'राइड बुक करें',

        appLanguage: 'ऐप की भाषा',
        about: 'के बारे में',
        account: 'खाता',
        deleteAccount: 'खाता हटाएं',

        myProfile: 'मेरी प्रोफाइल',
        goldMember: 'गोल्ड सदस्य',
    },
    Telugu: {
        myRides: 'నా ప్రయాణాలు',
        payments: 'చెల్లింపులు',
        offers: 'ఆఫర్లు & ప్రోమోలు',
        notifications: 'నోటిఫికేషన్లు',
        settings: 'సెట్టింగ్‌లు',
        safety: 'భద్రత',
        help: 'సహాయం',
        logout: 'లాగ్ అవుట్',
        version: 'వెర్షన్',

        whereTo: 'మీరు ఎక్కడికి వెళ్లాలి?',
        searchPlaceholder: '"మెట్రో స్టేషన్" వెతకండి',
        bookRide: 'రైడ్ బుక్ చేయండి',

        appLanguage: 'యాప్ భాష',
        about: 'గురించి',
        account: 'ఖాతా',
        deleteAccount: 'ఖాతా తొలగించండి',

        myProfile: 'నా ప్రొఫైల్',
        goldMember: 'గోల్డ్ సభ్యుడు',
    },
    Tamil: {
        myRides: 'எனது சவாரிகள்',
        payments: 'கொடுப்பனவுகள்',
        offers: 'சலுகைகள்',
        notifications: 'அறிவிப்புகள்',
        settings: 'அமைப்புகள்',
        safety: 'பாதுகாப்பு',
        help: 'உதவி',
        logout: 'வெளியேறு',
        version: 'பதிப்பு',

        whereTo: 'எங்கே செல்ல வேண்டும்?',
        searchPlaceholder: 'தேடு "மெட்ரோ நிலையம்"',
        bookRide: 'சவாரி பதிவு செய்',

        appLanguage: 'பயன்பாட்டு மொழி',
        about: 'பற்றி',
        account: 'கணக்கு',
        deleteAccount: 'கணக்கை நீக்கு',

        myProfile: 'என் சுயவிவரம்',
        goldMember: 'தங்க உறுப்பினர்',
    }
};

export function getTranslation(lang: string) {
    return translations[lang as Language] || translations['English'];
}
