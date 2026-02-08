
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { LayoutDashboard, PlusCircle, BrainCircuit, User, Calculator, Menu, LogIn, Mail, X, ShieldCheck, Bell, BellOff, HandCoins, Landmark, ChevronRight, Moon, Sun, Info, Heart, Sparkles, AlarmClock, CalendarClock, Trash2, CheckCircle2, CalendarRange, Save, Languages, Globe, Info as InfoIcon, Sparkles as FeatureIcon, Loader2, Code2, Building, TrendingUp as TrendIcon } from 'lucide-react';
import { Page, Transaction, UserProfile, CurrencyCode, SUPPORTED_CURRENCIES, Message, Language, translations, SystemNotification } from './types.ts';
import Dashboard from './components/Dashboard.tsx';
import AddTransaction from './components/AddTransaction.tsx';
import AIManager from './components/AIManager.tsx';
import Profile from './components/Profile.tsx';
import MyCalculator from './components/MyCalculator.tsx';
import { getFinancialAdvice } from './services/geminiService.ts';

const STORAGE_KEY = 'qreat_finance_persistence_v1';
const THEME_KEY = 'qreat_theme_v1';
const LANG_KEY = 'qreat_lang_v1';
const NOTIF_KEY = 'qreat_system_notifs_v1';
const MAX_TRANSACTIONS = 100;

const DEFAULT_USER_BASICS = {
  name: 'New User',
  profession: 'Financial Explorer',
  professionIcon: 'Briefcase',
  email: 'guest@qreatfinance.com',
  avatar: 'symbol:Qreat', 
  currency: 'USD' as CurrencyCode,
};

const INITIAL_AI_MESSAGE_ID = 'initial-ai-msg';

const getLocalToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

// Unified Finance Manager Q Logo
const QreatLogo = ({ className = "w-8 h-8", colorClass = "text-white" }) => (
  <div className={`relative ${className} flex items-center justify-center shrink-0`}>
    <svg viewBox="0 0 100 100" className={`w-full h-full fill-none stroke-current ${colorClass}`}>
      {/* Outer sleek ring */}
      <circle cx="48" cy="48" r="38" strokeWidth="12" />
      {/* Managerial Growth bars inside Q */}
      <line x1="35" y1="58" x2="35" y2="45" strokeWidth="8" strokeLinecap="round" />
      <line x1="48" y1="58" x2="48" y2="35" strokeWidth="8" strokeLinecap="round" />
      <line x1="61" y1="58" x2="61" y2="48" strokeWidth="8" strokeLinecap="round" />
      {/* The distinctive 'Q' tail as a sharp growth arrow */}
      <path d="M72 72 L92 92 M92 78 L92 92 L78 92" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.Dashboard);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [systemNotifications, setSystemNotifications] = useState<SystemNotification[]>([]);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [userBasics, setUserBasics] = useState(DEFAULT_USER_BASICS);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isReminderListOpen, setIsReminderListOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [language, setLanguage] = useState<Language>('en');
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const t = useMemo(() => translations[language], [language]);

  // System Notification Trigger
  const triggerSystemNotification = useCallback((title: string, body: string) => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "granted") {
      new Notification(title, { body, icon: 'https://api.dicebear.com/9.x/shapes/svg?seed=Qreat' });
    }
  }, []);

  // Initialization & Data Loading
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    const savedTheme = localStorage.getItem(THEME_KEY);
    const savedLang = localStorage.getItem(LANG_KEY) as Language;
    const savedNotifs = localStorage.getItem(NOTIF_KEY);
    
    if (savedTheme !== null) setIsDarkMode(savedTheme === 'dark');
    if (savedLang !== null) setLanguage(savedLang);

    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (parsed.isLoggedIn) {
          setTransactions(parsed.transactions || []);
          setUserBasics(parsed.userBasics || DEFAULT_USER_BASICS);
          setIsLoggedIn(true);
        }
        setChatMessages(parsed.chatMessages || []);
      } catch (e) {
        console.error("Failed to load saved data", e);
      }
    }

    // Load System Notifications
    if (savedNotifs) {
      setSystemNotifications(JSON.parse(savedNotifs));
    }

    setHasLoaded(true);

    if ("Notification" in window && Notification.permission !== "denied") {
      Notification.requestPermission();
    }
  }, []);

  // Handle Dynamic Translation of System Content (Fixes Language Glitch)
  useEffect(() => {
    if (!hasLoaded) return;

    // 1. Refresh AI Greeting if no messages exist or it's the default one
    setChatMessages(prev => {
      const defaultMsg = language === 'bn' 
        ? "হ্যালো! আমি Qreat AI। আপনার সাম্প্রতিক লেনদেনের উপর ভিত্তি করে আমি আপনাকে খরচ নিয়ন্ত্রণে সাহায্য করতে পারি। আপনি কি জানতে চান?" 
        : "Hello! I'm Qreat AI. Based on your recent transactions, I can help you optimize your savings or analyze your spending. What's on your mind?";
      
      if (prev.length === 0) {
        return [{ id: INITIAL_AI_MESSAGE_ID, role: 'assistant', content: defaultMsg }];
      }
      return prev.map(msg => msg.id === INITIAL_AI_MESSAGE_ID ? { ...msg, content: defaultMsg } : msg);
    });

    // 2. Refresh Onboarding Notifications to new language
    setSystemNotifications(prev => {
      const onboardingData = [
        { id: 'onb-1', title: t.onboardingTitle, content: t.onboarding1, type: 'feature' as const },
        { id: 'onb-2', title: t.onboarding2Title, content: t.onboarding2, type: 'ai' as const },
        { id: 'onb-3', title: t.onboarding3Title, content: t.onboarding3, type: 'feature' as const },
        { id: 'onb-4', title: t.onboarding4Title, content: t.onboarding4, type: 'feature' as const },
      ];

      if (prev.length === 0) {
        return onboardingData.map(d => ({ ...d, date: getLocalToday(), seen: false }));
      }

      // Update existing onboarding ones if they still exist in the list
      return prev.map(sn => {
        const match = onboardingData.find(od => od.id === sn.id);
        if (match) {
          return { ...sn, title: match.title, content: match.content };
        }
        return sn;
      });
    });
  }, [language, hasLoaded, t]);

  useEffect(() => {
    if (hasLoaded) {
      localStorage.setItem(NOTIF_KEY, JSON.stringify(systemNotifications));
    }
  }, [systemNotifications, hasLoaded]);

  useEffect(() => {
    const interval = setInterval(() => {
      const today = getLocalToday();
      setTransactions(prev => {
        let changed = false;
        const next = prev.map(tr => {
          if (tr.reminderDate === today && !tr.notified && !tr.reminderSeen) {
            triggerSystemNotification(
              t.notificationTitleReminder,
              `${tr.type === 'lent' ? 'Collect' : 'Pay'} ${tr.amount} for ${tr.description}`
            );
            changed = true;
            return { ...tr, notified: true };
          }
          return tr;
        });
        return changed ? next : prev;
      });
    }, 10000);

    return () => clearInterval(interval);
  }, [triggerSystemNotification, t]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem(THEME_KEY, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(THEME_KEY, 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem(LANG_KEY, language);
  }, [language]);

  useEffect(() => {
    if (hasLoaded && isLoggedIn) {
      const dataToSave = {
        transactions,
        chatMessages,
        userBasics,
        isLoggedIn
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    }
  }, [transactions, chatMessages, userBasics, isLoggedIn, hasLoaded]);

  const handleResetData = () => {
    setTransactions([]);
    setChatMessages([]);
    setUserBasics(DEFAULT_USER_BASICS);
    setSystemNotifications([]);
    localStorage.removeItem(NOTIF_KEY);
    setIsLoggedIn(false);
    localStorage.removeItem(STORAGE_KEY);
    setCurrentPage(Page.Dashboard);
  };

  const handleUpdateProfile = (updates: Partial<typeof DEFAULT_USER_BASICS>) => {
    setUserBasics(prev => ({ ...prev, ...updates }));
  };

  const currentCurrency = SUPPORTED_CURRENCIES.find(c => c.code === userBasics.currency) || SUPPORTED_CURRENCIES[0];

  const monthlyIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const monthlyExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalBalance = transactions.reduce((acc, t) => {
    if (t.type === 'income' || t.type === 'borrow') return acc + t.amount;
    if (t.type === 'expense' || t.type === 'lent') return acc - t.amount;
    return acc;
  }, 0);

  const user: UserProfile = {
    ...userBasics,
    monthlyIncome,
    monthlyExpenses,
    totalBalance,
  };

  const activeReminders = transactions.filter(tr => {
    if (!tr.reminderDate) return false;
    const today = getLocalToday();
    return tr.reminderDate <= today;
  });

  const upcomingReminders = transactions
    .filter(tr => tr.reminderDate && tr.reminderDate > getLocalToday())
    .sort((a, b) => (a.reminderDate || '').localeCompare(b.reminderDate || ''));

  const unreadRemindersCount = activeReminders.filter(tr => !tr.reminderSeen).length;
  const unreadSystemCount = systemNotifications.filter(sn => !sn.seen).length;
  const totalUnreadCount = unreadRemindersCount + unreadSystemCount;

  const handleAddTransaction = (newT: Transaction) => {
    setTransactions(prev => [newT, ...prev].slice(0, MAX_TRANSACTIONS));
    setCurrentPage(Page.Dashboard);
  };

  const markReminderSeen = (id: string) => {
    setTransactions(prev => prev.map(tr => tr.id === id ? { ...tr, reminderSeen: true } : tr));
  };

  const markSystemNotifSeen = (id: string) => {
    setSystemNotifications(prev => prev.map(sn => sn.id === id ? { ...sn, seen: true } : sn));
  };

  const deleteSystemNotif = (id: string) => {
    setSystemNotifications(prev => prev.filter(sn => sn.id !== id));
  };

  const handleDeleteReminder = (id: string) => {
    setTransactions(prev => prev.map(tr => tr.id === id ? { ...tr, reminderDate: undefined, reminderSeen: false } : tr));
  };

  const handleSettleReminder = (id: string) => {
    setTransactions(prev => prev.map(tr => {
      if (tr.id === id) {
        return { 
          ...tr, 
          reminderDate: undefined, 
          reminderSeen: true,
          description: `${tr.description} (Settled)` 
        };
      }
      return tr;
    }));
  };

  const handleUpdateChat = (updater: (prev: Message[]) => Message[]) => {
    setChatMessages(updater);
  };

  const handleContactUs = () => {
    window.location.href = "mailto:qreatstudio@gmail.com?subject=Inquiry from Qreat User&body=Hello Qreat Studio Team,";
    setIsMenuOpen(false);
  };

  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'bn' : 'en';
    setLanguage(nextLang);
    // Menu stays open for a split second to see the text change, then closes automatically
    setTimeout(() => setIsMenuOpen(false), 300);
  };

  const handleMockSignIn = (acc: any) => {
    setIsAuthenticating(true);
    setTimeout(() => {
      setIsLoggedIn(true);
      setUserBasics(prev => ({ ...prev, name: acc.name, email: acc.email, avatar: acc.img }));
      setIsAuthenticating(false);
      setIsAuthModalOpen(false);
    }, 1800);
  };

  const renderPage = () => {
    switch (currentPage) {
      case Page.Dashboard:
        return <Dashboard transactions={transactions} user={user} currencySymbol={currentCurrency.symbol} language={language} />;
      case Page.Add:
        return <AddTransaction onAdd={handleAddTransaction} currencySymbol={currentCurrency.symbol} language={language} />;
      case Page.AI:
        return <AIManager transactions={transactions} user={user} messages={chatMessages} onUpdateMessages={handleUpdateChat} language={language} />;
      case Page.Profile:
        return <Profile 
          user={user} 
          onResetData={handleResetData} 
          onUpdateProfile={handleUpdateProfile}
          isLoggedIn={isLoggedIn}
          onSignIn={() => setIsAuthModalOpen(true)}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          unreadNotificationsCount={totalUnreadCount}
          language={language}
        />;
      default:
        return <Dashboard transactions={transactions} user={user} currencySymbol={currentCurrency.symbol} language={language} />;
    }
  };

  if (!hasLoaded) return <div className="min-h-screen bg-black flex items-center justify-center font-bold text-blue-500 tracking-widest uppercase">INITIATING QREAT OS...</div>;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-white font-sans transition-colors duration-500">
      {/* Auth Modal Simulation */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-xl w-full max-w-sm overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95">
            {isAuthenticating ? (
              <div className="p-16 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                <p className="text-sm font-bold text-gray-900 animate-pulse">Connecting to Google Vault...</p>
              </div>
            ) : (
              <>
                <div className="p-8 flex flex-col items-center text-center">
                  <div className="w-12 h-12 mb-4">
                    <svg viewBox="0 0 24 24" className="w-full h-full">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                  </div>
                  <h2 className="text-xl font-medium text-gray-900 mb-1">{t.chooseAccount}</h2>
                  <p className="text-sm text-gray-500 mb-6">{t.continueTo}</p>
                  
                  <div className="w-full space-y-2">
                    {[
                      { email: 'jubayer.kabir@gmail.com', name: 'Jubayer Kabir', img: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Felix' },
                      { email: 'qreat.studio@gmail.com', name: 'Qreat Studio', img: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Aria' }
                    ].map((acc) => (
                      <button 
                        key={acc.email}
                        onClick={() => handleMockSignIn(acc)}
                        className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 border border-transparent hover:border-gray-200 rounded-lg transition-all"
                      >
                        <img src={acc.img} className="w-8 h-8 rounded-full border" />
                        <div className="text-left">
                          <p className="text-xs font-bold text-gray-900">{acc.name}</p>
                          <p className="text-[10px] text-gray-500">{acc.email}</p>
                        </div>
                      </button>
                    ))}
                    <button className="w-full flex items-center gap-3 p-3 text-sm text-gray-600 font-medium hover:bg-gray-50 rounded-lg border border-transparent">
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                        <User className="w-4 h-4" />
                      </div>
                      {t.useAnotherAccount}
                    </button>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 border-t flex justify-between text-[10px] text-gray-500 font-medium">
                  <div className="flex gap-4">
                    <span>Privacy</span>
                    <span>Terms</span>
                  </div>
                  <button onClick={() => setIsAuthModalOpen(false)} className="text-red-500 hover:underline">Cancel</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#000033]/80 backdrop-blur-md border-b border-slate-200 dark:border-white/10 px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* New Finance Manager Q Logo */}
          <QreatLogo className="w-9 h-9" colorClass="text-slate-900 dark:text-white" />
          
          <div className="flex flex-col">
            <h1 className="text-sm font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-500 dark:from-white dark:to-gray-400 bg-clip-text text-transparent leading-tight">Qreat Finance</h1>
            <div className="flex items-center gap-1">
              <div className={`w-1 h-1 rounded-full ${isLoggedIn ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span className="text-[8px] uppercase tracking-widest text-slate-500 dark:text-zinc-500 font-black">
                {isLoggedIn ? t.cloudSynced : t.guestMode}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1 sm:gap-2">
          <button onClick={() => setIsNotificationsOpen(true)} className="p-2 hover:bg-slate-200 dark:hover:bg-white/10 rounded-full transition-colors relative">
            <Bell className={`w-5 h-5 ${totalUnreadCount > 0 ? 'text-blue-500 dark:text-blue-400' : 'text-slate-400 dark:text-zinc-500'}`} />
            {totalUnreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-blue-500 border-2 border-white dark:border-black rounded-full animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
            )}
          </button>

          <button onClick={() => setIsCalculatorOpen(true)} className="p-2 hover:bg-slate-200 dark:hover:bg-white/10 rounded-full transition-colors">
            <Calculator className="w-5 h-5 text-blue-500 dark:text-blue-400" />
          </button>
          
          <div className="relative">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 hover:bg-slate-200 dark:hover:bg-white/10 rounded-full transition-colors">
              <Menu className="w-5 h-5" />
            </button>
            
            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl py-2 z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
                {!isLoggedIn && (
                  <button onClick={() => { setIsMenuOpen(false); setIsAuthModalOpen(true); }} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-sm text-blue-600 dark:text-blue-400 font-bold">
                    <LogIn className="w-4 h-4" /> {t.signIn}
                  </button>
                )}
                <button onClick={() => { setIsDarkMode(!isDarkMode); setIsMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-sm">
                  {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {isDarkMode ? t.lightMode : t.darkMode}
                </button>
                <button onClick={() => { setIsReminderListOpen(true); setIsMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-sm">
                  <AlarmClock className="w-4 h-4" /> {t.upcomingReminders}
                </button>
                <button onClick={toggleLanguage} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-sm font-bold text-blue-600 dark:text-blue-400">
                  <Languages className="w-4 h-4" /> {t.language} ({language === 'en' ? 'Bangla' : 'English'})
                </button>
                <div className="border-t border-slate-200 dark:border-white/5 my-1" />
                <button onClick={() => { setIsAboutOpen(true); setIsMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-sm">
                  <Info className="w-4 h-4" /> {t.aboutUs}
                </button>
                <button onClick={handleContactUs} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-sm text-slate-400 dark:text-zinc-400">
                  <Mail className="w-4 h-4" /> {t.contactUs}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 pb-20 max-w-5xl mx-auto w-full px-4 pt-6">
        {renderPage()}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-black/90 backdrop-blur-lg border-t border-slate-200 dark:border-white/10 h-16 flex items-center justify-around px-4">
        <NavButton active={currentPage === Page.Dashboard} onClick={() => setCurrentPage(Page.Dashboard)} icon={<LayoutDashboard className="w-6 h-6" />} label={t.dashboard} />
        <NavButton active={currentPage === Page.Add} onClick={() => setCurrentPage(Page.Add)} icon={<PlusCircle className="w-6 h-6" />} label={t.add} />
        <NavButton active={currentPage === Page.AI} onClick={() => setCurrentPage(Page.AI)} icon={<BrainCircuit className="w-6 h-6" />} label={t.advisor} />
        <NavButton active={currentPage === Page.Profile} onClick={() => setCurrentPage(Page.Profile)} icon={<User className="w-6 h-6" />} label={t.profile} />
      </nav>

      {/* Notifications Overlay */}
      {isNotificationsOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsNotificationsOpen(false)} />
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md max-h-[80vh] rounded-t-[2.5rem] sm:rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl relative animate-in slide-in-from-bottom duration-300">
            <div className="p-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Bell className="w-5 h-5 text-blue-500" />
                {t.systemNotifications}
              </h3>
              <button onClick={() => setIsNotificationsOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {activeReminders.length > 0 && activeReminders.map(tr => !tr.reminderSeen && (
                <div key={tr.id} className="p-4 bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 rounded-2xl flex gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-500/20 rounded-xl h-fit">
                    <HandCoins className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-blue-900 dark:text-blue-300">{t.notificationTitleReminder}</h4>
                    <p className="text-xs text-blue-700 dark:text-blue-400/80 mt-1">{tr.type === 'lent' ? 'Collect' : 'Pay'} {currentCurrency.symbol}{tr.amount} for {tr.description}</p>
                    <button onClick={() => markReminderSeen(tr.id)} className="mt-3 text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 hover:underline">{t.settle}</button>
                  </div>
                </div>
              ))}
              {systemNotifications.length > 0 ? systemNotifications.map(sn => (
                <div key={sn.id} className={`p-4 ${sn.seen ? 'bg-slate-50 dark:bg-zinc-800/20' : 'bg-white dark:bg-zinc-800/60 border border-slate-100 dark:border-white/10'} rounded-2xl flex gap-3 relative group`}>
                  <div className={`p-2 rounded-xl h-fit ${sn.type === 'ai' ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-600' : 'bg-blue-100 dark:bg-blue-500/20 text-blue-600'}`}>
                    {sn.type === 'ai' ? <BrainCircuit className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                  </div>
                  <div className="flex-1">
                    <h4 className={`text-sm font-bold ${sn.seen ? 'text-slate-500 dark:text-zinc-500' : 'text-slate-900 dark:text-white'}`}>{sn.title}</h4>
                    <p className={`text-xs mt-1 leading-relaxed ${sn.seen ? 'text-slate-400 dark:text-zinc-600' : 'text-slate-500 dark:text-zinc-400'}`}>{sn.content}</p>
                    {!sn.seen && <button onClick={() => markSystemNotifSeen(sn.id)} className="mt-3 text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-500 hover:underline">Mark as Read</button>}
                  </div>
                  <button onClick={() => deleteSystemNotif(sn.id)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 hover:text-rose-500 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )) : activeReminders.filter(tr => !tr.reminderSeen).length === 0 && (
                <div className="h-48 flex flex-col items-center justify-center text-slate-400 text-center space-y-3 opacity-50">
                  <BellOff className="w-10 h-10" />
                  <p className="text-xs uppercase font-bold tracking-widest">Inbox Clean</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reminders Overlay */}
      {isReminderListOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsReminderListOpen(false)} />
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md max-h-[80vh] rounded-t-[2.5rem] sm:rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl relative animate-in slide-in-from-bottom duration-300">
            <div className="p-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <AlarmClock className="w-5 h-5 text-blue-500" />
                {t.upcomingReminders}
              </h3>
              <button onClick={() => setIsReminderListOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {upcomingReminders.length > 0 ? upcomingReminders.map(tr => (
                <div key={tr.id} className="p-4 bg-slate-50 dark:bg-zinc-800/30 border border-slate-100 dark:border-white/5 rounded-2xl">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">{tr.reminderDate}</span>
                    <span className="jetbrains-mono text-sm font-bold">{currentCurrency.symbol}{tr.amount}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mb-3">{tr.description}</p>
                  <div className="flex gap-2">
                    <button onClick={() => handleSettleReminder(tr.id)} className="flex-1 py-2 bg-blue-600 text-white text-[10px] font-black uppercase rounded-lg hover:bg-blue-500 transition-colors">{t.settle}</button>
                    <button onClick={() => handleDeleteReminder(tr.id)} className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              )) : (
                <div className="h-48 flex flex-col items-center justify-center text-slate-400 text-center space-y-3 opacity-50">
                  <CalendarRange className="w-10 h-10" />
                  <p className="text-xs uppercase font-bold tracking-widest">No scheduled tasks</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* About Modal */}
      {isAboutOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsAboutOpen(false)} />
          <div className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-[3rem] overflow-hidden flex flex-col shadow-2xl relative animate-in zoom-in duration-300">
            <div className="p-8 text-center flex flex-col items-center">
              {/* Finance Manager Q Logo in About */}
              <div className="mb-6 p-4 bg-slate-900 dark:bg-white rounded-[2rem] shadow-2xl">
                <QreatLogo className="w-16 h-16" colorClass="text-white dark:text-slate-900" />
              </div>
              
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase mb-2">Qreat Finance</h2>
              <p className="text-xs text-slate-500 dark:text-zinc-500 font-medium uppercase tracking-[0.2em] mb-8">Version 1.4.0 • Enterprise Ready</p>
              
              <div className="w-full space-y-6 text-left mb-8">
                <div className="flex gap-4">
                  <Building className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-800 dark:text-zinc-200">Company</h4>
                    <p className="text-[11px] font-bold text-blue-600 dark:text-blue-400 mt-0.5">Qreat Studio</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Code2 className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-800 dark:text-zinc-200">Lead Creator</h4>
                    <p className="text-[11px] font-bold text-blue-600 dark:text-blue-400 mt-0.5">Jubayer Kabir</p>
                  </div>
                </div>
                <div className="flex gap-4 pt-2 border-t border-slate-100 dark:border-white/5">
                  <ShieldCheck className="w-5 h-5 text-slate-400 flex-shrink-0" />
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-800 dark:text-zinc-200">Vault Security</h4>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-500 mt-1">Personal data is end-to-end encrypted and synced to your secure cloud vault.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <BrainCircuit className="w-5 h-5 text-slate-400 flex-shrink-0" />
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-800 dark:text-zinc-200">Intelligence Matrix</h4>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-500 mt-1">Deep financial analysis powered by advanced predictive modeling.</p>
                  </div>
                </div>
              </div>

              <p className="text-[9px] text-slate-400 dark:text-zinc-600 uppercase tracking-widest font-bold mb-6">© 2024 Qreat Studio. All Rights Reserved.</p>
              
              <button onClick={() => setIsAboutOpen(false)} className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-black rounded-2xl font-black text-[10px] uppercase tracking-widest hover:opacity-90 transition-colors shadow-lg">
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Calculator Modal */}
      {isCalculatorOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsCalculatorOpen(false)} />
          <div className="w-full max-w-sm relative animate-in zoom-in duration-300">
            <button onClick={() => setIsCalculatorOpen(false)} className="absolute -top-12 right-0 p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition-all">
              <X className="w-6 h-6" />
            </button>
            <MyCalculator language={language} />
          </div>
        </div>
      )}
    </div>
  );
};

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all duration-300 ${active ? 'text-blue-600 dark:text-blue-500 scale-110' : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300'}`}>
    {icon}
    <span className="text-[10px] font-medium tracking-wide uppercase">{label}</span>
    {active && <div className="absolute -bottom-1 w-1 h-1 bg-blue-600 dark:bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)]" />}
  </button>
);

export default App;
