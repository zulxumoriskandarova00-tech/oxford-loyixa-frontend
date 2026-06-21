import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { API_URL } from '../context/AuthContext';
import { Trophy, Star, Medal } from 'lucide-react';

const Leaderboard = () => {
  const { token } = useAuth();
  const { t } = useLanguage();
  const [board, setBoard] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch(`${API_URL}/leaderboard`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setBoard(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLeaderboard();
  }, [token]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{t('leaderboardTitle')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{t('leaderboardSubtitle')}</p>
      </div>

      {/* Leaderboard Table Card */}
      <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-850 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <th className="py-4 px-6">{t('rank')}</th>
                <th className="py-4 px-6">{t('name')}</th>
                <th className="py-4 px-6">{t('level')}</th>
                <th className="py-4 px-6 text-right">{t('completedTests')}</th>
                <th className="py-4 px-6 text-right">{t('earnings')}</th>
              </tr>
            </thead>
            <tbody>
              {board.map((student, index) => {
                const isTop3 = index < 3;
                return (
                  <tr
                    key={student.id}
                    className="border-b border-slate-50 dark:border-slate-900 last:border-b-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors text-sm font-semibold"
                  >
                    {/* Rank */}
                    <td className="py-4.5 px-6">
                      <div className="flex items-center gap-1">
                        {index === 0 && <Medal className="w-5 h-5 text-amber-400" />}
                        {index === 1 && <Medal className="w-5 h-5 text-slate-300" />}
                        {index === 2 && <Medal className="w-5 h-5 text-amber-600" />}
                        {!isTop3 && (
                          <span className="w-5 h-5 text-xs text-slate-400 flex items-center justify-center font-bold">
                            {index + 1}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Name & Avatar */}
                    <td className="py-4.5 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 flex items-center justify-center overflow-hidden shrink-0 uppercase text-xs font-bold text-blue-500">
                          {student.avatar ? (
                            <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${student.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                            student.username.slice(0,2)
                          )}
                        </div>
                        <div>
                          <h4 className="text-slate-900 dark:text-white font-bold leading-none">{student.name}</h4>
                          <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">@{student.username}</span>
                        </div>
                      </div>
                    </td>

                    {/* Level */}
                    <td className="py-4.5 px-6">
                      <span className={`px-2.5 py-1 text-[9px] font-extrabold tracking-wider rounded-lg uppercase ${
                        student.level === 'Beginner' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                        student.level === 'Elementary' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                        'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'
                      }`}>
                        {student.level}
                      </span>
                    </td>

                    {/* Tests count */}
                    <td className="py-4.5 px-6 text-right text-slate-500 dark:text-slate-400 font-mono">
                      {student.completedTests}
                    </td>

                    {/* Total Earned */}
                    <td className="py-4.5 px-6 text-right text-emerald-500 font-extrabold font-mono">
                      {student.earnedMoney?.toLocaleString()} so'm
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default Leaderboard;
