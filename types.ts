
export type TransactionType = 'income' | 'expense' | 'lent' | 'borrow';

export type CurrencyCode = 'USD' | 'EUR' | 'BDT' | 'GBP' | 'INR' | 'JPY' | 'QRE';

export type Language = 'en' | 'bn';

export interface Currency {
  code: CurrencyCode;
  symbol: string;
  name: string;
}

export const SUPPORTED_CURRENCIES: Currency[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'QRE', symbol: 'Q', name: 'Qreat Coin' },
];

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  type: TransactionType;
  reminderDate?: string;
  reminderSeen?: boolean;
  notified?: boolean; // Track if a system notification was sent
}

export interface SystemNotification {
  id: string;
  title: string;
  content: string;
  date: string;
  seen: boolean;
  type: 'feature' | 'alert' | 'ai';
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export interface UserProfile {
  name: string;
  profession: string;
  professionIcon: string; 
  email: string;
  avatar: string;
  currency: CurrencyCode;
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
}

export enum Page {
  Dashboard = 'dashboard',
  Add = 'add',
  AI = 'ai',
  Profile = 'profile'
}

export const translations = {
  en: {
    dashboard: "Dashboard",
    add: "Add",
    advisor: "Advisor",
    profile: "Profile",
    netBalance: "Net Balance",
    income: "Income",
    expense: "Expense",
    lent: "Lent",
    borrowed: "Borrowed",
    marketConfirmed: "Market Confirmed",
    flowActivity: "Flow Activity",
    assetAllocation: "Asset Allocation",
    stream: "Stream",
    history: "History",
    noEntries: "No entries found",
    financialInput: "Financial Input",
    captureFlow: "Capture your capital flow with precision.",
    quickInject: "Quick Inject",
    classification: "Classification",
    timeline: "Timeline",
    settlementAlert: "Settlement Alert",
    contextualNotes: "Contextual Notes",
    commitToLedger: "Commit to Ledger",
    financialIntelligence: "Financial Intelligence",
    verifiedAccuracy: "Verified Accuracy",
    askSpending: "Ask about your spending, saving tips...",
    analyzeSpending: "Analyze my spending",
    howToSave: "How to save money?",
    showBalance: "Show my balance",
    regionalPreferences: "Regional Preferences",
    activeCurrency: "Active Currency",
    factoryReset: "Factory Reset All Data",
    signIn: "Sign In",
    cloudVault: "Sign In for Cloud Vault",
    contactUs: "Contact Us",
    aboutUs: "About Us",
    language: "Language",
    upcomingReminders: "Upcoming Reminders",
    lightMode: "Light Mode",
    darkMode: "Dark Mode",
    guestMode: "Guest Mode",
    cloudSynced: "Cloud Synced",
    reminders: "Reminders",
    scheduled: "Scheduled",
    settle: "Settle",
    reschedule: "Reschedule",
    remove: "Remove",
    close: "Close",
    abort: "Abort",
    confirmReset: "CONFIRM FACTORY RESET",
    resetWarning: "This action is irreversible. It will wipe your entire history.",
    people: "People",
    symbols: "Symbols",
    closeGallery: "Close Gallery",
    whoResponsible: "Who is responsible for this debt?",
    fromWhom: "From whom was this acquired?",
    recordPurpose: "Record the purpose...",
    hePaid: "He Paid",
    iPaid: "I Paid",
    signInWithGoogle: "Sign in with Google",
    chooseAccount: "Choose an account",
    continueTo: "to continue to Qreat Finance",
    useAnotherAccount: "Use another account",
    systemNotifications: "System Notifications",
    enableNotifications: "Enable notifications for reminders and AI insights.",
    notificationTitleReminder: "Financial Reminder",
    notificationTitleAI: "AI Wealth Insight",
    onboardingTitle: "Welcome to Qreat OS",
    onboarding1: "Start your journey to financial freedom with Qreat.",
    onboarding2Title: "AI Intelligence",
    onboarding2: "Ask our AI advisor for smart spending tips anytime.",
    onboarding3Title: "Vault Security",
    onboarding3: "Your data is encrypted and synced safely with your account.",
    onboarding4Title: "Custom Symbols",
    onboarding4: "Express your unique style with custom profile symbols.",
    clearAll: "Clear All",
    delete: "Delete",
  },
  bn: {
    dashboard: "ড্যাশবোর্ড",
    add: "যোগ করুন",
    advisor: "উপদেষ্টা",
    profile: "প্রোফাইল",
    netBalance: "মোট ব্যালেন্স",
    income: "আয়",
    expense: "ব্যয়",
    lent: "ধার দেওয়া",
    borrowed: "ধার নেওয়া",
    marketConfirmed: "বাজার নিশ্চিত",
    flowActivity: "লেনদেনের গতিবিধি",
    assetAllocation: "সম্পদ বণ্টন",
    stream: "বর্তমান তালিকা",
    history: "ইতিহাস",
    noEntries: "কোনো তথ্য পাওয়া যায়নি",
    financialInput: "আর্থিক ইনপুট",
    captureFlow: "আপনার পুঁজির প্রবাহ নিখুঁতভাবে রেকর্ড করুন।",
    quickInject: "দ্রুত ইনপুট",
    classification: "শ্রেণীবিভাগ",
    timeline: "সময়রেখা",
    settlementAlert: "নিষ্পত্তি সতর্কতা",
    contextualNotes: "প্রাসঙ্গিক নোট",
    commitToLedger: "লেজারে সংরক্ষণ করুন",
    financialIntelligence: "আর্থিক বুদ্ধিমত্তা",
    verifiedAccuracy: "যাচাইকৃত সঠিকতা",
    askSpending: "আপনার খরচ বা জমানোর টিপস সম্পর্কে জিজ্ঞাসা করুন...",
    analyzeSpending: "আমার খরচ বিশ্লেষণ করুন",
    howToSave: "কিভাবে টাকা জমানো যায়?",
    showBalance: "আমার ব্যালেন্স দেখান",
    regionalPreferences: "আঞ্চলিক পছন্দসমূহ",
    activeCurrency: "সক্রিয় মুদ্রা",
    factoryReset: "সব তথ্য মুছে ফেলুন",
    signIn: "সাইন ইন",
    cloudVault: "ক্লাউড ভল্টের জন্য সাইন ইন করুন",
    contactUs: "যোগাযোগ করুন",
    aboutUs: "আমাদের সম্পর্কে",
    language: "ভাষা",
    upcomingReminders: "আসন্ন রিমাইন্ডার",
    lightMode: "লাইট মোড",
    darkMode: "ডার্ক মোড",
    guestMode: "গেস্ট মোড",
    cloudSynced: "ক্লাউড সিঙ্কড",
    reminders: "রিমাইন্ডার",
    scheduled: "তফসিলভুক্ত",
    settle: "নিষ্পত্তি",
    reschedule: "সময় পরিবর্তন",
    remove: "সরিয়ে ফেলুন",
    close: "বন্ধ করুন",
    abort: "বাতিল করুন",
    confirmReset: "রিসেট নিশ্চিত করুন",
    resetWarning: "এই পদক্ষেপটি অপরিবর্তনীয়। এটি আপনার সম্পূর্ণ ইতিহাস মুছে ফেলবে।",
    people: "মানুষ",
    symbols: "প্রতীক",
    closeGallery: "গ্যালারি বন্ধ করুন",
    whoResponsible: "এই ঋণের জন্য কে দায়ী?",
    fromWhom: "কার কাছ থেকে এটি নেওয়া হয়েছে?",
    recordPurpose: "উদ্দেশ্য লিখুন...",
    hePaid: "সে পরিশোধ করেছে",
    iPaid: "আমি পরিশোধ করেছি",
    signInWithGoogle: "গুগল দিয়ে সাইন ইন করুন",
    chooseAccount: "একটি অ্যাকাউন্ট বেছে নিন",
    continueTo: "Qreat Finance এ এগিয়ে যেতে",
    useAnotherAccount: "অন্য অ্যাকাউন্ট ব্যবহার করুন",
    systemNotifications: "সিস্টেম নোটিফিকেশন",
    enableNotifications: "রিমাইন্ডার এবং এআই ইনসাইট পেতে নোটিফিকেশন চালু করুন।",
    notificationTitleReminder: "আর্থিক রিমাইন্ডার",
    notificationTitleAI: "এআই পরামর্শ",
    onboardingTitle: "স্বাগতম Qreat OS-এ",
    onboarding1: "Qreat-এর সাথে আপনার আর্থিক স্বাধীনতার যাত্রা শুরু করুন।",
    onboarding2Title: "এআই বুদ্ধিমত্তা",
    onboarding2: "স্মার্ট খরচের টিপসের জন্য আমাদের উপদেষ্টাকে জিজ্ঞাসা করুন।",
    onboarding3Title: "ভল্ট সুরক্ষা",
    onboarding3: "আপনার ডেটা এনক্রিপ্টেড এবং নিরাপদে আপনার অ্যাকাউন্টে সিঙ্ক করা হয়।",
    onboarding4Title: "কাস্টম প্রতীক",
    onboarding4: "আপনার প্রোফাইলে কাস্টম প্রতীকের মাধ্যমে আপনার স্টাইল প্রকাশ করুন।",
    clearAll: "সব মুছুন",
    delete: "মুছে ফেলুন",
  }
};
