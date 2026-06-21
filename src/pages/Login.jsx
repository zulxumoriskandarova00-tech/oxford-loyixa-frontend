import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Key, User, BookOpen, Globe } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [activeTab, setActiveTab] = useState('student'); // 'student' or 'admin'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      // Validate credentials depending on activeTab
      if (activeTab === 'admin' && username.toUpperCase() !== 'SITORA') {
        throw new Error(t('loginError'));
      }
      await login(username, password);
    } catch (err) {
      setError(err.message || t('loginError'));
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col justify-between relative overflow-hidden font-sans">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500 rounded-full blur-[120px] opacity-20 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-600 rounded-full blur-[120px] opacity-25 pointer-events-none"></div>

      {/* Language Switcher header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-200">
            Oxford
          </span>
        </div>

        <div className="flex items-center gap-2 bg-slate-800/60 border border-slate-700/50 rounded-xl p-1.5 backdrop-blur-md">
          <Globe className="w-4 h-4 text-slate-400 ml-1.5" />
          <button
            onClick={() => setLanguage('en')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
              language === 'en' ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            EN
          </button>
          <button
            onClick={() => setLanguage('uz')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
              language === 'uz' ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            UZ
          </button>
          <button
            onClick={() => setLanguage('ru')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
              language === 'ru' ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            RU
          </button>
        </div>
      </header>

      {/* Login Card Container */}
      <main className="flex-grow flex items-center justify-center px-4 z-10 py-12">
        <div className="w-full max-w-md bg-slate-900/40 border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl relative">
          
          <div className="text-center mb-8">
            <h1 className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-2">
              {t('loginTitle')}
            </h1>
            <p className="text-sm text-slate-400">
              {t('loginSubtitle')}
            </p>
          </div>

          {/* Portal Switcher Tabs */}
          <div className="grid grid-cols-2 p-1 bg-slate-950/60 rounded-xl border border-white/5 mb-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab('student');
                setError('');
              }}
              className={`py-2 text-sm font-semibold rounded-lg transition-all ${
                activeTab === 'student'
                  ? 'bg-blue-600/90 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t('studentTab')}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('admin');
                setError('');
              }}
              className={`py-2 text-sm font-semibold rounded-lg transition-all ${
                activeTab === 'admin'
                  ? 'bg-indigo-600/90 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t('adminTab')}
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold rounded-xl text-center">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider pl-1">
                {t('username')}
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  required
                  placeholder={activeTab === 'admin' ? 'e.g. SITORA' : 'e.g. temur12'}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-950/50 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider pl-1">
                {t('password')}
              </label>
              <div className="relative">
                <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950/50 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg ${
                activeTab === 'admin'
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-indigo-500/20'
                  : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 shadow-blue-500/20'
              } disabled:opacity-50 active:scale-[0.98]`}
            >
              {isSubmitting ? '...' : t('signIn')}
            </button>
          </form>

        </div>
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-6 text-xs text-slate-500 z-10">
        © 2026 Oxford English Learning Platform. All rights reserved.
      </footer>
    </div>
  );
};

export default Login;
