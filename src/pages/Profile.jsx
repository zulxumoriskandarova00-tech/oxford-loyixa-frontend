import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { API_URL } from '../context/AuthContext';
import { User, Shield, Wallet, BookOpen, GraduationCap, Clock, Award, History } from 'lucide-react';

const Profile = () => {
  const { user, token, updateUser } = useAuth();
  const { t } = useLanguage();

  const [rewardHistory, setRewardHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('rewards'); // 'rewards' or 'logins'
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || 'avatar1');

  const avatarsList = ['avatar1', 'avatar2', 'avatar3', 'avatar4', 'avatar5', 'avatar6', 'avatar7', 'avatar8'];

  // Fetch Reward history
  useEffect(() => {
    const fetchRewardHistory = async () => {
      try {
        const response = await fetch(`${API_URL}/rewards/history`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setRewardHistory(data);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchRewardHistory();
  }, [token]);

  const handleUpdateAvatar = async (avatar) => {
    setSelectedAvatar(avatar);
    try {
      const response = await fetch(`${API_URL}/auth/avatar`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ avatar })
      });
      if (response.ok) {
        const data = await response.json();
        updateUser({ avatar: data.avatar });
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* HEADER: USER DETAILS & AVATAR GALLERY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm backdrop-blur-xl flex flex-col items-center justify-between text-center min-h-[300px]">
          <div className="space-y-4">
            {/* Active Avatar */}
            <div className="w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-950 border-2 border-blue-500/20 flex items-center justify-center text-4xl shadow-inner overflow-hidden uppercase font-bold text-blue-500">
              {user?.avatar ? (
                <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${user.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                user?.username.slice(0, 2)
              )}
            </div>
            
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white leading-none">{user?.name}</h2>
              <span className="text-xs text-slate-400 font-semibold mt-1.5 block">@{user?.username}</span>
            </div>

            <div className="flex gap-2 justify-center">
              <span className="px-2.5 py-1 text-[9px] font-extrabold tracking-wider rounded-lg uppercase bg-blue-500/10 text-blue-500 border border-blue-500/20">
                {user?.level}
              </span>
              <span className={`px-2.5 py-1 text-[9px] font-extrabold tracking-wider rounded-lg uppercase ${
                user?.status === 'active'
                  ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                  : 'bg-red-500/10 text-red-500 border border-red-500/20 animate-pulse'
              }`}>
                {user?.status === 'active' ? t('active') : t('blocked')}
              </span>
            </div>
          </div>

          <div className="w-full pt-6 border-t border-slate-100 dark:border-slate-850 mt-4 text-xs font-semibold text-slate-400 space-y-1.5">
            <p>{t('phone')}: <span className="text-slate-800 dark:text-slate-200">{user?.phone || 'Not provided'}</span></p>
            <p>{t('joinDate')}: <span className="text-slate-800 dark:text-slate-200">{new Date(user?.joinDate).toLocaleDateString()}</span></p>
          </div>
        </div>

        {/* Avatar customizer gallery */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm backdrop-blur-xl space-y-4">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-850">
            <h3 className="font-extrabold text-base">{t('avatarGallery')}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Select a robot companion to represent your learning profile</p>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-4 pt-2">
            {avatarsList.map((av) => {
              const isSelected = selectedAvatar === av;
              return (
                <button
                  key={av}
                  onClick={() => handleUpdateAvatar(av)}
                  className={`aspect-square rounded-2xl bg-slate-50 dark:bg-slate-950 border-2 transition-all p-1 flex items-center justify-center ${
                    isSelected ? 'border-blue-500 shadow-md shadow-blue-500/10 bg-blue-500/5' : 'border-slate-200 dark:border-slate-850 hover:border-slate-400'
                  }`}
                >
                  <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${av}`} alt="Avatar option" className="w-full h-full object-cover" />
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* TABS CONTAINER: REWARD LOGS VS LOGIN LOGS */}
      <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm backdrop-blur-xl space-y-6">
        
        {/* Tab switch buttons */}
        <div className="flex border-b border-slate-100 dark:border-slate-850">
          <button
            onClick={() => setActiveTab('rewards')}
            className={`py-3 px-6 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'rewards'
                ? 'border-blue-500 text-blue-500'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-4 h-4" /> {t('rewardHistory')}
          </button>
          <button
            onClick={() => setActiveTab('logins')}
            className={`py-3 px-6 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'logins'
                ? 'border-blue-500 text-blue-500'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" /> {t('loginHistory')}
          </button>
        </div>

        {/* Tab content 1: Reward Logs */}
        {activeTab === 'rewards' && (
          <div className="overflow-x-auto">
            {rewardHistory.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-500 font-semibold">{t('noHistory')}</div>
            ) : (
              <table className="w-full text-left border-collapse text-xs font-semibold">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 px-2">{t('rewardSource')}</th>
                    <th className="pb-3 px-2">{t('rewardTarget')}</th>
                    <th className="pb-3 px-2 text-right">{t('rewardAmount')}</th>
                    <th className="pb-3 px-2 text-right">{t('date')}</th>
                  </tr>
                </thead>
                <tbody>
                  {rewardHistory.map((item) => (
                    <tr key={item._id} className="border-b border-slate-50 dark:border-slate-900 last:border-b-0 hover:bg-slate-100/50 dark:hover:bg-slate-900/10">
                      <td className="py-3 px-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold ${
                          item.source === 'test' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/10' : 'bg-violet-500/10 text-violet-400 border border-violet-500/10'
                        }`}>
                          {item.source}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-slate-800 dark:text-slate-200">{item.targetTitle}</td>
                      <td className="py-3 px-2 text-right text-emerald-500 font-bold font-mono">+{item.amount} so'm</td>
                      <td className="py-3 px-2 text-right text-slate-400 font-mono">{new Date(item.date).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab content 2: Login Logs */}
        {activeTab === 'logins' && (
          <div className="overflow-x-auto">
            {!user?.loginHistory || user.loginHistory.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-500 font-semibold">{t('noHistory')}</div>
            ) : (
              <table className="w-full text-left border-collapse text-xs font-semibold">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 uppercase tracking-wider font-bold">
                    <th className="pb-3 px-2">{t('ipAddress')}</th>
                    <th className="pb-3 px-2 text-right">{t('date')}</th>
                  </tr>
                </thead>
                <tbody>
                  {[...user.loginHistory].reverse().map((log, idx) => (
                    <tr key={idx} className="border-b border-slate-50 dark:border-slate-900 last:border-b-0 hover:bg-slate-100/50 dark:hover:bg-slate-900/10">
                      <td className="py-3 px-2 text-slate-700 dark:text-slate-300 font-mono">{log.ip || '127.0.0.1'}</td>
                      <td className="py-3 px-2 text-right text-slate-400 font-mono">{new Date(log.date).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

      </div>

    </div>
  );
};

export default Profile;
