import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useRealtime } from '../context/RealtimeContext';
import { API_URL } from '../context/AuthContext';
import { BookText, Timer, ChevronRight, ChevronLeft, Award, Lock, CheckCircle2 } from 'lucide-react';

const Reading = () => {
  const { user, token, updateUser } = useAuth();
  const { t } = useLanguage();
  const { systemSettings } = useRealtime();

  const [passages, setPassages] = useState([]);
  const [selectedPassage, setSelectedPassage] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isPracticeActive, setIsPracticeActive] = useState(false);

  // Timer
  const [secondsSpent, setSecondsSpent] = useState(0);
  const timerRef = useRef(null);

  // Result
  const [readingResult, setReadingResult] = useState(null);

  // Fetch readings
  useEffect(() => {
    const fetchReadings = async () => {
      try {
        const response = await fetch(`${API_URL}/readings`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setPassages(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReadings();
  }, [token]);

  const handleStartPractice = (passage) => {
    if (user.status === 'blocked') {
      alert('Your account is blocked. You cannot access reading practices.');
      return;
    }

    setSelectedPassage(passage);
    setAnswers({});
    setReadingResult(null);
    setCurrentQIndex(0);
    setSecondsSpent(0);
    setIsPracticeActive(true);

    // Start Timer count up
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecondsSpent(prev => prev + 1);
    }, 1000);
  };

  const handleSelectOption = (qId, optionIdx) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: optionIdx
    }));
  };

  const handleSubmitPractice = async () => {
    // Check if some questions are unanswered
    const totalQ = selectedPassage.questions.length;
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < totalQ) {
      if (!window.confirm(`You answered ${answeredCount} out of ${totalQ} questions. Are you sure you want to submit?`)) {
        return;
      }
    } else {
      if (!window.confirm('Are you sure you want to submit your answers?')) {
        return;
      }
    }

    setIsPracticeActive(false);
    clearInterval(timerRef.current);

    try {
      const response = await fetch(`${API_URL}/readings/${selectedPassage._id || selectedPassage.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ answers })
      });

      if (response.ok) {
        const data = await response.json();
        setReadingResult(data);
        updateUser({ balance: data.newBalance });
      } else {
        alert('Failed to submit reading passage.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const formatStopwatch = (secs) => {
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

  // Load reward values dynamically
  const rewardPayout = systemSettings ? systemSettings.readingReward : 5000;
  const minScoreReq = systemSettings ? systemSettings.minReadingScoreForReward : 22;

  const currentQ = selectedPassage?.questions[currentQIndex];
  const currentQIdStr = currentQ?._id || currentQ?.id;

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* PASSAGES CATALOG VIEW */}
      {!selectedPassage && !readingResult && (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">{t('readingTitle')}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{t('readingSubtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {passages.map((passage) => (
              <div key={passage._id || passage.id} className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm backdrop-blur-xl flex flex-col justify-between hover:border-blue-500/40 dark:hover:border-blue-500/20 transition-all group">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className={`px-2.5 py-1 text-[9px] font-extrabold tracking-wider rounded-lg uppercase ${
                      passage.level === 'Beginner' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                      passage.level === 'Elementary' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                      'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'
                    }`}>
                      {passage.level}
                    </span>
                    <BookText className="w-5 h-5 text-slate-400 dark:text-slate-650" />
                  </div>

                  <h3 className="font-extrabold text-base mb-1 truncate text-slate-900 dark:text-white">{passage.title}</h3>
                  <p className="text-xs text-slate-400 mb-6 font-medium leading-relaxed">
                    Test contains {passage.questions?.length} reading comprehension questions.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Pass Reward</span>
                    <span className="text-sm font-extrabold text-emerald-500">{rewardPayout?.toLocaleString()} so'm</span>
                  </div>

                  <button
                    onClick={() => handleStartPractice(passage)}
                    disabled={user.status === 'blocked'}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700/50 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-blue-500/10 flex items-center gap-1.5 active:scale-[0.97]"
                  >
                    {user.status === 'blocked' ? (
                      <>
                        <Lock className="w-3.5 h-3.5" /> Blocked
                      </>
                    ) : (
                      t('startReading')
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACTIVE READING SPLIT SCREEN PRACTICE VIEW */}
      {selectedPassage && isPracticeActive && !readingResult && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-190px)] min-h-[500px]">
          
          {/* Left Column: Reading Passage Text */}
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 backdrop-blur-xl overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-850">
                <h2 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">{t('passage')}</h2>
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-400">
                  <Timer className="w-3.5 h-3.5 text-blue-500" />
                  {formatStopwatch(secondsSpent)}
                </div>
              </div>
              
              <div className="text-slate-800 dark:text-slate-200 text-sm leading-8 font-medium font-serif whitespace-pre-line pr-2 select-none">
                {selectedPassage.passageText}
              </div>
            </div>
            
            <div className="pt-4 border-t border-slate-100 dark:border-slate-850 text-[10px] text-slate-500 font-semibold">
              {t('scoreRequirement')}
            </div>
          </div>

          {/* Right Column: Question Navigator and Choice Selector */}
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 backdrop-blur-xl overflow-y-auto flex flex-col justify-between">
            <div>
              
              {/* Bubble Grid Navigation */}
              <div className="space-y-2 mb-6">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider pl-1">{t('questionNav')}</span>
                <div className="flex flex-wrap gap-2">
                  {selectedPassage.questions.map((q, idx) => {
                    const qIdStr = (q._id || q.id).toString();
                    const isAnswered = answers[qIdStr] !== undefined;
                    const isActive = currentQIndex === idx;

                    return (
                      <button
                        key={idx}
                        onClick={() => setCurrentQIndex(idx)}
                        className={`w-8 h-8 rounded-lg font-bold text-xs border transition-all flex items-center justify-center ${
                          isActive
                            ? 'bg-blue-600 border-blue-500 text-white shadow-md'
                            : isAnswered
                            ? 'bg-blue-500/10 border-blue-500/20 text-blue-500'
                            : 'bg-slate-50 dark:bg-slate-950/20 border-slate-200 dark:border-slate-805 text-slate-400 hover:text-white'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Question Box */}
              {currentQ && (
                <div className="space-y-5 animate-fade-in">
                  <div className="flex items-start gap-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-900 p-4 rounded-2xl">
                    <span className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                      {currentQIndex + 1}
                    </span>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white leading-relaxed">
                      {currentQ.question}
                    </h3>
                  </div>

                  {/* Choice option buttons */}
                  <div className="space-y-2.5 pl-1">
                    {currentQ.options.map((opt, optIdx) => {
                      const isSelected = answers[currentQIdStr] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectOption(currentQIdStr, optIdx)}
                          className={`w-full p-4 text-left rounded-2xl text-xs font-semibold border transition-all ${
                            isSelected
                              ? 'bg-blue-600/90 border-blue-500 text-white shadow-md'
                              : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-950/10 dark:hover:bg-slate-950/30 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="w-5 h-5 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center font-bold text-[10px] float-left mr-2.5">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>

            {/* Bottom Question Controls & Submit button */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentQIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentQIndex === 0}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-850 text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentQIndex(prev => Math.min(selectedPassage.questions.length - 1, prev + 1))}
                  disabled={currentQIndex === selectedPassage.questions.length - 1}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-850 text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleSubmitPractice}
                className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/10 active:scale-[0.98] transition-all"
              >
                Submit Reading
              </button>
            </div>

          </div>

        </div>
      )}

      {/* READING PRACTICE RESULT VIEW */}
      {readingResult && (
        <div className="max-w-md mx-auto bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-6 shadow-2xl backdrop-blur-xl animate-slide-up">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center border mx-auto shadow-lg ${
            readingResult.passed
              ? 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 border-emerald-500/20 shadow-emerald-500/5'
              : 'bg-red-500/10 dark:bg-red-500/20 text-red-500 border-red-500/20 shadow-red-500/5'
          }`}>
            {readingResult.passed ? <Award className="w-9 h-9" /> : <Lock className="w-9 h-9" />}
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {readingResult.passed ? t('readingPassed') : t('readingFailed')}
            </h2>
            <p className="text-xs text-slate-400 font-medium">Practice completed in {formatStopwatch(secondsSpent)}</p>
          </div>

          {/* Score breakdown */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-900 rounded-2xl">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">{t('testScore')}</span>
              <span className="text-base font-extrabold text-blue-500">{readingResult.score}</span>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-900 rounded-2xl">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">{t('rewardEarned')}</span>
              <span className={`text-base font-extrabold ${readingResult.passed ? 'text-emerald-500' : 'text-slate-500'}`}>
                {readingResult.rewardEarned > 0 ? `+${readingResult.rewardEarned.toLocaleString()}` : 0} so'm
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-3 pt-2">
            <button
              onClick={() => {
                setSelectedPassage(null);
                setReadingResult(null);
              }}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-all shadow-md"
            >
              Back to Practices
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Reading;
