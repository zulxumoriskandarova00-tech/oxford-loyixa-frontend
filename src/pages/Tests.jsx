import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useRealtime } from '../context/RealtimeContext';
import { API_URL } from '../context/AuthContext';
import { NavLink } from 'react-router-dom';
import { GraduationCap, Timer, AlertOctagon, HelpCircle, Trophy, Award, Lock } from 'lucide-react';

const Tests = () => {
  const { user, token, updateUser } = useAuth();
  const { t } = useLanguage();
  const { systemSettings } = useRealtime();

  const [tests, setTests] = useState([]);
  const [selectedTest, setSelectedTest] = useState(null);
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isTestActive, setIsTestActive] = useState(false);

  // Timer
  const [secondsLeft, setSecondsLeft] = useState(0);
  const timerRef = useRef(null);

  // Anti-Cheat State
  const [cheatWarning, setCheatWarning] = useState(null); // 'warning1' | 'warning2' | 'blocked'
  const isTestActiveRef = useRef(false);

  // Result state
  const [testResult, setTestResult] = useState(null);

  // Fetch tests
  useEffect(() => {
    const fetchTests = async () => {
      try {
        const response = await fetch(`${API_URL}/tests`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setTests(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTests();
  }, [token]);

  // Anti-Cheat: Listeners for Tab Change & Focus Lost
  useEffect(() => {
    isTestActiveRef.current = isTestActive;

    const handleCheating = async () => {
      if (!isTestActiveRef.current) return;

      try {
        const response = await fetch(`${API_URL}/violations/report`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          if (data.actionTaken === 'blocked') {
            setCheatWarning('blocked');
            setIsTestActive(false);
            isTestActiveRef.current = false;
            clearInterval(timerRef.current);
            updateUser({ status: 'blocked', blockExpiresAt: data.blockExpiresAt });
          } else if (data.warningCount === 1) {
            setCheatWarning('warning1');
          } else if (data.warningCount === 2) {
            setCheatWarning('warning2');
          }
        }
      } catch (err) {
        console.error('Failed to report cheating violation:', err);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        handleCheating();
      }
    };

    const handleBlur = () => {
      handleCheating();
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isTestActive, token]);

  const handleStartTest = (test) => {
    if (user.status === 'blocked') {
      alert('Your account is blocked. You cannot take tests.');
      return;
    }

    setSelectedTest(test);
    setAnswers({});
    setTestResult(null);
    setCheatWarning(null);

    // Shuffle and set questions locally (already randomized from API if student, but double check)
    setActiveQuestions(test.questions);
    
    // 1 minute per question
    setSecondsLeft(test.questions.length * 60);
    setIsTestActive(true);

    // Start Timer
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSelectOption = (qId, optionIdx) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: optionIdx
    }));
  };

  const handleManualSubmit = () => {
    if (window.confirm(t('submitTest') + '?')) {
      submitExam();
    }
  };

  const handleAutoSubmit = () => {
    alert('Time has expired! Submitting your answers automatically.');
    submitExam();
  };

  const submitExam = async () => {
    setIsTestActive(false);
    isTestActiveRef.current = false;
    clearInterval(timerRef.current);

    try {
      const response = await fetch(`${API_URL}/tests/${selectedTest._id || selectedTest.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ answers })
      });

      if (response.ok) {
        const data = await response.json();
        setTestResult(data);
        updateUser({ balance: data.newBalance });
      } else {
        alert('Failed to submit exam.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCloseWarning = () => {
    setCheatWarning(null);
  };

  // Format seconds to mm:ss
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Get dynamic rewards from settings
  const getRewardVal = (lvl) => {
    if (systemSettings && systemSettings.testRewards) {
      return systemSettings.testRewards[lvl] || 50;
    }
    return lvl === 'Beginner' ? 50 : lvl === 'Elementary' ? 100 : 150;
  };

  return (
    <div className="space-y-8 animate-fade-in relative">
      
      {/* CHEATING WARNING OVERLAY MODAL */}
      {cheatWarning && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-red-500/30 rounded-3xl p-8 text-center space-y-6 shadow-2xl relative animate-slide-up">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 border border-red-500/20 mx-auto shadow-lg shadow-red-500/5">
              <AlertOctagon className="w-9 h-9" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-white">
                {cheatWarning === 'blocked' ? t('cheatBlockedTitle') : t('cheatWarningTitle')}
              </h3>
              <p className="text-sm text-slate-400 font-medium leading-relaxed">
                {cheatWarning === 'warning1' && t('cheatWarning1')}
                {cheatWarning === 'warning2' && t('cheatWarning2')}
                {cheatWarning === 'blocked' && t('cheatBlockedMsg')}
              </p>
            </div>

            {cheatWarning !== 'blocked' ? (
              <button
                onClick={handleCloseWarning}
                className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl transition-all shadow-md"
              >
                {t('close')}
              </button>
            ) : (
              <NavLink
                to="/dashboard"
                onClick={() => setCheatWarning(null)}
                className="block w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-xl transition-all text-center"
              >
                Return to Dashboard
              </NavLink>
            )}
          </div>
        </div>
      )}

      {/* EXAMS LISTING VIEW */}
      {!selectedTest && !testResult && (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">{t('testsTitle')}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{t('testsSubtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.map((test) => {
              const testLvlReward = getRewardVal(test.level);
              return (
                <div key={test._id || test.id} className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm backdrop-blur-xl flex flex-col justify-between hover:border-blue-500/40 dark:hover:border-blue-500/20 transition-all group">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className={`px-2.5 py-1 text-[9px] font-extrabold tracking-wider rounded-lg uppercase ${
                        test.level === 'Beginner' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                        test.level === 'Elementary' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                        'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'
                      }`}>
                        {test.level}
                      </span>
                      <GraduationCap className="w-5 h-5 text-slate-400 dark:text-slate-650" />
                    </div>

                    <h3 className="font-extrabold text-base mb-1 truncate text-slate-900 dark:text-white">{test.title}</h3>
                    <p className="text-xs text-slate-400 mb-6 font-medium">
                      {test.questions?.length} Questions • {test.questions?.length} Mins
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">{t('testPriceReward')}</span>
                      <span className="text-sm font-extrabold text-emerald-500">{testLvlReward} so'm</span>
                    </div>

                    <button
                      onClick={() => handleStartTest(test)}
                      disabled={user.status === 'blocked'}
                      className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700/50 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-blue-500/10 flex items-center gap-1.5 active:scale-[0.97]"
                    >
                      {user.status === 'blocked' ? (
                        <>
                          <Lock className="w-3.5 h-3.5" /> Blocked
                        </>
                      ) : (
                        t('startTest')
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ACTIVE TEST TAKING VIEW */}
      {selectedTest && isTestActive && !testResult && (
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Header Progress and Timer */}
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm backdrop-blur-xl flex items-center justify-between sticky top-20 z-10">
            <div>
              <h2 className="font-extrabold text-sm text-slate-900 dark:text-white truncate max-w-[250px]">{selectedTest.title}</h2>
              <span className="text-xs text-slate-400 font-bold block">{t('randomizedActive')}</span>
            </div>

            <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl ${secondsLeft < 60 ? 'bg-red-500/10 border-red-500/20 text-red-500 animate-pulse' : 'bg-blue-500/10 border-blue-500/20 text-blue-500'} border font-mono font-bold text-sm tracking-widest`}>
              <Timer className="w-4 h-4" />
              {formatTime(secondsLeft)}
            </div>
          </div>

          {/* Questions list */}
          <div className="space-y-6">
            {activeQuestions.map((q, qIndex) => {
             const qIdStr = String(q?._id || q?.id || qIndex);
              return (
                <div key={qIdStr} className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm backdrop-blur-xl space-y-4">
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                      {qIndex + 1}
                    </span>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white leading-relaxed">{q.question}</h3>
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-9">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = answers[qIdStr] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleSelectOption(qIdStr, optIdx)}
                          className={`w-full p-3.5 text-left rounded-xl text-xs font-semibold border transition-all ${
                            isSelected
                              ? 'bg-blue-600/90 border-blue-500 text-white shadow-md'
                              : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-950/20 dark:hover:bg-slate-950/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="w-5 h-5 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center font-bold text-[10px] float-left mr-2.5 -mt-0.5">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Submit Action */}
          <div className="flex justify-end pt-4">
            <button
              onClick={handleManualSubmit}
              className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-2xl transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
            >
              {t('submitTest')}
            </button>
          </div>
        </div>
      )}

      {/* EXAM RESULT VIEW */}
      {testResult && (
        <div className="max-w-md mx-auto bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-6 shadow-2xl backdrop-blur-xl animate-slide-up">
          <div className="w-16 h-16 bg-blue-500/10 dark:bg-blue-500/20 text-blue-500 rounded-full flex items-center justify-center border border-blue-500/20 mx-auto shadow-lg shadow-blue-500/5">
            <Award className="w-9 h-9" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{t('testCompleted')}</h2>
            <p className="text-xs text-slate-400 font-medium">Thank you for submitting your answers</p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-900 rounded-2xl">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">{t('testScore')}</span>
              <span className="text-base font-extrabold text-blue-500">{testResult.score}</span>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-900 rounded-2xl">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">{t('rewardEarned')}</span>
              <span className="text-base font-extrabold text-emerald-500">+{testResult.rewardEarned} so'm</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-3 pt-2">
            <NavLink
              to="/leaderboard"
              onClick={() => {
                setSelectedTest(null);
                setTestResult(null);
              }}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5"
            >
              <Trophy className="w-4 h-4" /> View Leaderboard
            </NavLink>
            
            <button
              onClick={() => {
                setSelectedTest(null);
                setTestResult(null);
              }}
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 hover:dark:bg-slate-750 text-slate-950 dark:text-white font-bold text-sm rounded-xl transition-all border border-slate-200 dark:border-slate-700/50"
            >
              Back to Tests
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Tests;
