import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useRealtime } from '../context/RealtimeContext';
import { NavLink } from 'react-router-dom';
import {
  User,
  Wallet,
  GraduationCap,
  BookOpen,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
  BookText
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { liveNotifications } = useRealtime();

  const [timeLeft, setTimeLeft] = useState('');
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    const checkBlock = () => {
      if (user.status === 'blocked' && user.blockExpiresAt) {
        const diff = new Date(user.blockExpiresAt) - new Date();
        if (diff > 0) {
          setIsBlocked(true);
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const secs = Math.floor((diff % (1000 * 60)) / 1000);
          setTimeLeft(`${hours}h ${mins}m ${secs}s`);
        } else {
          setIsBlocked(false);
        }
      } else {
        setIsBlocked(false);
      }
    };

    checkBlock();
    const interval = setInterval(checkBlock, 1000);
    return () => clearInterval(interval);
  }, [user]);

  // Take the 3 most recent notifications
  const recentNotifs = liveNotifications.slice(0, 3);

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* BLOCKED ACCOUNT BANNER */}
      {isBlocked && (
        <div className="p-6 bg-red-500/10 border border-red-500/30 dark:border-red-500/20 text-red-500 dark:text-red-400 rounded-3xl backdrop-blur-xl flex flex-col md:flex-row items-center gap-5 shadow-lg shadow-red-500/5">
          <div className="p-3 bg-red-500/10 dark:bg-red-500/20 rounded-2xl">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <div className="flex-grow text-center md:text-left space-y-1">
            <h3 className="font-extrabold text-lg leading-tight uppercase tracking-wide">
              {t('cheatBlockedTitle')}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {t('cheatBlockedMsg')}
            </p>
          </div>
          <div className="px-6 py-3 bg-red-500/10 dark:bg-red-500/25 border border-red-500/20 rounded-2xl font-mono font-bold text-center tracking-wider shrink-0 text-lg">
            <Clock className="w-4 h-4 inline mr-2 -mt-0.5" />
            {timeLeft}
          </div>
        </div>
      )}

      {/* DASHBOARD SUMMARY CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Wallet Balance Card */}
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm backdrop-blur-xl relative overflow-hidden group">
          <div className="absolute top-[-30px] right-[-30px] w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:scale-150 transition-all"></div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('balance')}</span>
            <div className="p-2.5 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 rounded-2xl">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
            {user?.balance?.toLocaleString()} <span className="text-sm font-semibold text-slate-400">{t('som')}</span>
          </h3>
          <p className="text-xs text-slate-400 mt-2 flex items-center gap-1 font-medium">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            {t('earnedMoney')}: {user?.earnedMoney?.toLocaleString()} {t('som')}
          </p>
        </div>

        {/* Exams Taken Card */}
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm backdrop-blur-xl relative overflow-hidden group">
          <div className="absolute top-[-30px] right-[-30px] w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:scale-150 transition-all"></div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('completedTests')}</span>
            <div className="p-2.5 bg-blue-500/10 dark:bg-blue-500/20 text-blue-500 rounded-2xl">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
            {user?.completedTests}
          </h3>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            {t('level')}: <span className="font-bold text-blue-400">{user?.level}</span>
          </p>
        </div>

        {/* Books Read Card */}
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm backdrop-blur-xl relative overflow-hidden group">
          <div className="absolute top-[-30px] right-[-30px] w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:scale-150 transition-all"></div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('booksRead')}</span>
            <div className="p-2.5 bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-500 rounded-2xl">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
            {user?.booksRead}
          </h3>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            Active reading habits
          </p>
        </div>

        {/* Account Status Card */}
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm backdrop-blur-xl relative overflow-hidden group">
          <div className="absolute top-[-30px] right-[-30px] w-24 h-24 bg-violet-500/10 rounded-full blur-2xl group-hover:scale-150 transition-all"></div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('status')}</span>
            <div className="p-2.5 bg-violet-500/10 dark:bg-violet-500/20 text-violet-500 rounded-2xl">
              <User className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-xl font-extrabold leading-tight">
            {user?.status === 'active' ? (
              <span className="text-emerald-500">{t('active')}</span>
            ) : (
              <span className="text-red-500">{t('blocked')}</span>
            )}
          </h3>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            {t('joinDate')}: {new Date(user?.joinDate).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* MID SECTION: QUICK NAV & NOTIFICATIONS FEED */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Quick Navigate Area */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-lg font-extrabold tracking-tight">{t('welcomeBack')}, select a section:</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Nav to Books */}
            <NavLink
              to="/books"
              className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl backdrop-blur-xl flex flex-col justify-between h-48 hover:border-blue-500 dark:hover:border-blue-500/30 transition-all group"
            >
              <div className="p-3 bg-blue-500/10 dark:bg-blue-500/20 text-blue-500 rounded-2xl w-fit">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-base mb-1 group-hover:text-blue-500 transition-colors">{t('books')}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-semibold">
                  Read literature <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </p>
              </div>
            </NavLink>

            {/* Nav to Tests */}
            <NavLink
              to="/tests"
              className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl backdrop-blur-xl flex flex-col justify-between h-48 hover:border-indigo-500 dark:hover:border-indigo-500/30 transition-all group"
            >
              <div className="p-3 bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-500 rounded-2xl w-fit">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-base mb-1 group-hover:text-indigo-500 transition-colors">{t('tests')}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-semibold">
                  Exams & grammar <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </p>
              </div>
            </NavLink>

            {/* Nav to Reading */}
            <NavLink
              to="/reading"
              className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl backdrop-blur-xl flex flex-col justify-between h-48 hover:border-violet-500 dark:hover:border-violet-500/30 transition-all group"
            >
              <div className="p-3 bg-violet-500/10 dark:bg-violet-500/20 text-violet-500 rounded-2xl w-fit">
                <BookText className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-base mb-1 group-hover:text-violet-500 transition-colors">{t('reading')}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-semibold">
                  Earn 5,000 so'm <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </p>
              </div>
            </NavLink>

          </div>
        </div>

        {/* Notifications feed */}
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 backdrop-blur-xl flex flex-col">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100 dark:border-slate-850">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            <h3 className="font-extrabold text-base">{t('notifications')}</h3>
          </div>

          <div className="flex-grow space-y-4">
            {recentNotifs.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-500">
                {t('noNotifications')}
              </div>
            ) : (
              recentNotifs.map((notif) => (
                <div key={notif._id} className="p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-905 rounded-2xl text-xs space-y-1.5 transition-all">
                  <p className="font-medium text-slate-700 dark:text-slate-300 line-clamp-2">{notif.message}</p>
                  <span className="text-[9px] text-slate-400 dark:text-slate-500">
                    {new Date(notif.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
