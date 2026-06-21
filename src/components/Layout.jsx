import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useRealtime } from '../context/RealtimeContext';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  BookText,
  Trophy,
  User,
  Shield,
  LogOut,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  Wallet,
  Globe
} from 'lucide-react';

const Layout = ({ children, darkMode, setDarkMode }) => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { liveNotifications, markAllAsRead } = useRealtime();
  const navigate = useNavigate();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    if (!darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const activeLinkClass = "flex items-center gap-3.5 px-4 py-3 rounded-xl font-bold bg-blue-600/90 text-white shadow-lg shadow-blue-500/20 transition-all";
  const inactiveLinkClass = "flex items-center gap-3.5 px-4 py-3 rounded-xl font-semibold text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all";

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const unreadNotifCount = liveNotifications.filter(n => !n.read).length;

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'} flex font-sans transition-colors duration-300`}>
      
      {/* BACKGROUND GRAPHICS (GLASSMORPHISM) */}
      <div className="fixed top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-blue-500/10 blur-[150px] pointer-events-none"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-violet-500/10 blur-[150px] pointer-events-none"></div>

      {/* SIDEBAR - DESKTOP */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 backdrop-blur-xl h-screen sticky top-0 z-20 shrink-0">
        
        {/* LOGO */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-blue-400 dark:to-indigo-200">
            Oxford
          </span>
        </div>

        {/* SIDEBAR NAVIGATION LINKS */}
        <nav className="flex-grow p-4 space-y-1.5 overflow-y-auto">
          <NavLink to="/dashboard" className={({ active }) => active ? activeLinkClass : inactiveLinkClass}>
            <LayoutDashboard className="w-5 h-5" />
            {t('dashboard')}
          </NavLink>
          <NavLink to="/books" className={({ active }) => active ? activeLinkClass : inactiveLinkClass}>
            <BookOpen className="w-5 h-5" />
            {t('books')}
          </NavLink>
          <NavLink to="/tests" className={({ active }) => active ? activeLinkClass : inactiveLinkClass}>
            <GraduationCap className="w-5 h-5" />
            {t('tests')}
          </NavLink>
          <NavLink to="/reading" className={({ active }) => active ? activeLinkClass : inactiveLinkClass}>
            <BookText className="w-5 h-5" />
            {t('reading')}
          </NavLink>
          <NavLink to="/leaderboard" className={({ active }) => active ? activeLinkClass : inactiveLinkClass}>
            <Trophy className="w-5 h-5" />
            {t('leaderboard')}
          </NavLink>
          <NavLink to="/profile" className={({ active }) => active ? activeLinkClass : inactiveLinkClass}>
            <User className="w-5 h-5" />
            {t('profile')}
          </NavLink>

          {/* ADMIN ONLY TAB */}
          {user && user.role === 'admin' && (
            <NavLink to="/admin" className={({ active }) => active ? activeLinkClass : "flex items-center gap-3.5 px-4 py-3 rounded-xl font-semibold text-indigo-400 hover:text-indigo-200 hover:bg-indigo-500/5 border border-indigo-500/10 transition-all"}>
              <Shield className="w-5 h-5 text-indigo-400" />
              {t('adminPanel')}
            </NavLink>
          )}
        </nav>

        {/* USER PROFILE INFO & LOGOUT */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="w-10 h-10 rounded-full bg-slate-800 dark:bg-slate-900 border border-slate-700/50 flex items-center justify-center text-lg shadow-inner overflow-hidden uppercase font-bold text-blue-400">
              {user && user.avatar ? (
                <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${user.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                user?.username.slice(0, 2)
              )}
            </div>
            <div className="truncate">
              <h4 className="text-sm font-bold truncate max-w-[130px]">{user?.name}</h4>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                {user?.role}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl font-bold bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-all border border-red-500/10"
          >
            <LogOut className="w-5 h-5" />
            {t('logout')}
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md flex items-center justify-between px-6 z-30">
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
        
        <span className="text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-indigo-600">
          Oxford
        </span>

        <button onClick={() => setNotifDrawerOpen(true)} className="relative p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-white">
          <Bell className="w-5 h-5" />
          {unreadNotifCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
          )}
        </button>
      </div>

      {/* MOBILE SLIDE-OUT MENU */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
          <aside className="w-64 bg-slate-900 h-full border-r border-slate-800 flex flex-col p-6 space-y-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <span className="text-lg font-bold text-white">Oxford</span>
              <button onClick={() => setMobileMenuOpen(false)}>
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            
            <nav className="flex-grow space-y-1.5" onClick={() => setMobileMenuOpen(false)}>
              <NavLink to="/dashboard" className={({ active }) => active ? activeLinkClass : inactiveLinkClass}>
                <LayoutDashboard className="w-5 h-5" />
                {t('dashboard')}
              </NavLink>
              <NavLink to="/books" className={({ active }) => active ? activeLinkClass : inactiveLinkClass}>
                <BookOpen className="w-5 h-5" />
                {t('books')}
              </NavLink>
              <NavLink to="/tests" className={({ active }) => active ? activeLinkClass : inactiveLinkClass}>
                <GraduationCap className="w-5 h-5" />
                {t('tests')}
              </NavLink>
              <NavLink to="/reading" className={({ active }) => active ? activeLinkClass : inactiveLinkClass}>
                <BookText className="w-5 h-5" />
                {t('reading')}
              </NavLink>
              <NavLink to="/leaderboard" className={({ active }) => active ? activeLinkClass : inactiveLinkClass}>
                <Trophy className="w-5 h-5" />
                {t('leaderboard')}
              </NavLink>
              <NavLink to="/profile" className={({ active }) => active ? activeLinkClass : inactiveLinkClass}>
                <User className="w-5 h-5" />
                {t('profile')}
              </NavLink>

              {user && user.role === 'admin' && (
                <NavLink to="/admin" className={({ active }) => active ? activeLinkClass : "flex items-center gap-3.5 px-4 py-3 rounded-xl font-semibold text-indigo-400 hover:text-indigo-200 hover:bg-indigo-500/5 border border-indigo-500/10 transition-all"}>
                  <Shield className="w-5 h-5" />
                  {t('adminPanel')}
                </NavLink>
              )}
            </nav>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold bg-red-500/15 hover:bg-red-500/25 text-red-500 transition-all border border-red-500/10"
            >
              <LogOut className="w-5 h-5" />
              {t('logout')}
            </button>
          </aside>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex-grow flex flex-col min-w-0 pt-16 lg:pt-0">
        
        {/* HEADER BAR - DESKTOP */}
        <header className="hidden lg:flex items-center justify-between px-8 py-5 border-b border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 backdrop-blur-xl z-10 sticky top-0">
          
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-500 dark:from-white dark:to-slate-400">
              {t('welcomeBack')}, {user?.name.split(' ')[0]}!
            </h2>
            
            {/* Status Badge */}
            <span className={`px-3 py-1 text-[10px] uppercase font-extrabold tracking-wider rounded-full border ${
              user?.status === 'active'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                : 'bg-red-500/10 border-red-500/20 text-red-500 animate-pulse'
            }`}>
              {user?.status === 'active' ? t('active') : t('blocked')}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Balance Widget (Student Only) */}
            {user?.role === 'student' && (
              <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-gradient-to-tr from-emerald-500/10 to-teal-500/5 dark:from-emerald-500/10 dark:to-teal-500/5 border border-emerald-500/20 dark:border-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold transition-all shadow-sm">
                <Wallet className="w-5 h-5 text-emerald-500" />
                <span className="text-sm tracking-wide">
                  {user.balance?.toLocaleString()} {t('som')}
                </span>
              </div>
            )}

            {/* Language Switcher */}
            <div className="flex items-center bg-slate-200/50 dark:bg-slate-900/60 border border-slate-300/40 dark:border-slate-800/50 rounded-xl p-1">
              <Globe className="w-3.5 h-3.5 text-slate-500 mr-1 ml-1" />
              <button onClick={() => setLanguage('en')} className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${language === 'en' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>EN</button>
              <button onClick={() => setLanguage('uz')} className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${language === 'uz' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>UZ</button>
              <button onClick={() => setLanguage('ru')} className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${language === 'ru' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>RU</button>
            </div>

            {/* Theme Toggle */}
            <button onClick={toggleDarkMode} className="p-2.5 rounded-xl bg-slate-200/50 dark:bg-slate-900/60 border border-slate-300/40 dark:border-slate-800/50 hover:bg-slate-300 dark:hover:bg-slate-800 transition-colors">
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>

            {/* Notification bell */}
            <button
              onClick={() => setNotifDrawerOpen(true)}
              className="relative p-2.5 rounded-xl bg-slate-200/50 dark:bg-slate-900/60 border border-slate-300/40 dark:border-slate-800/50 hover:bg-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              <Bell className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              {unreadNotifCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>
          </div>
        </header>

        {/* CONTAINER FOR INJECTED PAGES */}
        <main className="flex-grow p-6 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto relative">
          {children}
        </main>
      </div>

      {/* NOTIFICATION PANEL SLIDE-OUT TRAY */}
      {notifDrawerOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm flex justify-end" onClick={() => setNotifDrawerOpen(false)}>
          <div
            className="w-full max-w-md bg-white dark:bg-slate-950 h-full border-l border-slate-200 dark:border-slate-950 p-6 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-blue-500" />
                <h3 className="text-lg font-bold">{t('notifications')}</h3>
              </div>
              <button onClick={() => setNotifDrawerOpen(false)}>
                <X className="w-6 h-6 text-slate-400 hover:text-white" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto py-4 space-y-3">
              {liveNotifications.length === 0 ? (
                <div className="text-center py-12 text-sm text-slate-500">
                  {t('noNotifications')}
                </div>
              ) : (
                liveNotifications.map((notif) => (
                  <div
                    key={notif._id}
                    className={`p-4 rounded-2xl border text-sm transition-all ${
                      notif.read
                        ? 'bg-slate-50 dark:bg-slate-900/20 border-slate-100 dark:border-slate-900 text-slate-500'
                        : 'bg-blue-500/5 border-blue-500/10 dark:border-blue-500/10 text-slate-950 dark:text-slate-100 font-medium'
                    }`}
                  >
                    <p className="mb-2 line-clamp-3">{notif.message}</p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">
                      {new Date(notif.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>

            {unreadNotifCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-blue-500/20"
              >
                {t('markAllRead')}
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default Layout;
