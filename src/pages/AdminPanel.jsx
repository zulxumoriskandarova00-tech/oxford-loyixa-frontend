import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useRealtime } from '../context/RealtimeContext';
import { API_URL } from '../context/AuthContext';
import {
  Users,
  BookOpen,
  GraduationCap,
  BookText,
  Settings,
  Bell,
  BarChart3,
  UserPlus,
  Trash2,
  Edit2,
  Lock,
  Unlock,
  Plus,
  X,
  RefreshCw,
  Info
} from 'lucide-react';

const AdminPanel = () => {
  const { token, user: adminUser } = useAuth();
  const { t } = useLanguage();
  const { socket } = useRealtime();

  const [activeTab, setActiveTab] = useState('analytics'); // analytics, students, books, tests, readings, rewards, notifications

  // State Lists
  const [students, setStudents] = useState([]);
  const [books, setBooks] = useState([]);
  const [tests, setTests] = useState([]);
  const [readings, setReadings] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [rewardsSettings, setRewardsSettings] = useState(null);

  // Loading States
  const [loading, setLoading] = useState(false);

  // Forms / Modals state
  const [studentModal, setStudentModal] = useState({ open: false, mode: 'create', data: null });
  const [studentForm, setStudentForm] = useState({ name: '', username: '', password: '', phone: '', level: 'Beginner', balance: 0 });
  
  const [bookModal, setBookModal] = useState({ open: false, mode: 'create', data: null });
  const [bookForm, setBookForm] = useState({ title: '', author: '', level: 'Beginner', coverImageUrl: '', description: '', pagesText: '' });

  const [testModal, setTestModal] = useState({ open: false, mode: 'create', data: null });
  const [testForm, setTestForm] = useState({ title: '', level: 'Beginner', questions: [] });
  const [questionForm, setQuestionForm] = useState({ question: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 0, category: 'grammar' });

  const [readingModal, setReadingModal] = useState({ open: false, mode: 'create', data: null });
  const [readingForm, setReadingForm] = useState({ title: '', level: 'Beginner', passageText: '', questions: Array(25).fill({ question: '', options: ['', '', '', ''], correctOption: 0, category: 'reading' }) });
  const [activeReadingQIndex, setActiveReadingQIndex] = useState(0);

  const [notifForm, setNotifForm] = useState({ message: '', type: 'all', recipientUsername: '' });

  // Load Admin Data
  const loadAdminData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      // Fetch stats
      const statsRes = await fetch(`${API_URL}/admin/analytics`, { headers });
      if (statsRes.ok) setAnalytics(await statsRes.json());

      // Fetch settings
      const settingsRes = await fetch(`${API_URL}/admin/settings`, { headers });
      if (settingsRes.ok) {
        const setts = await settingsRes.json();
        setRewardsSettings(setts);
      }

      // Fetch lists
      const studRes = await fetch(`${API_URL}/students`, { headers });
      if (studRes.ok) setStudents(await studRes.json());

      const bookRes = await fetch(`${API_URL}/books`, { headers });
      if (bookRes.ok) setBooks(await bookRes.json());

      const testRes = await fetch(`${API_URL}/tests`, { headers });
      if (testRes.ok) setTests(await testRes.json());

      const readRes = await fetch(`${API_URL}/readings`, { headers });
      if (readRes.ok) setReadings(await readRes.json());

    } catch (e) {
      console.error('Failed to load admin panel data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadAdminData();
    }
  }, [token]);

  // Live Sync socket listeners for Admin panel updates
  useEffect(() => {
    if (socket) {
      socket.on('new-test-submission', () => loadAdminData());
      socket.on('new-reading-submission', () => loadAdminData());
      socket.on('new-violation-logged', () => loadAdminData());
      socket.on('student-status-changed', () => loadAdminData());
    }
  }, [socket]);

  // ==========================================
  // STUDENT METHODS
  // ==========================================
  const handleOpenStudentModal = (mode, data = null) => {
    if (mode === 'create') {
      setStudentForm({ name: '', username: '', password: '', phone: '', level: 'Beginner', balance: 0 });
    } else {
      setStudentForm({
        name: data.name,
        username: data.username,
        password: '',
        phone: data.phone || '',
        level: data.level,
        balance: data.balance || 0
      });
    }
    setStudentModal({ open: true, mode, data });
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    
    try {
      if (studentModal.mode === 'create') {
        const res = await fetch(`${API_URL}/students`, {
          method: 'POST',
          headers,
          body: JSON.stringify(studentForm)
        });
        if (res.ok) {
          alert('Student created successfully');
          setStudentModal({ open: false, mode: 'create', data: null });
          loadAdminData();
        } else {
          const err = await res.json();
          alert(err.message || 'Error');
        }
      } else {
        const payload = { ...studentForm };
        if (!payload.password) delete payload.password; // Do not overwrite if blank

        const res = await fetch(`${API_URL}/students/${studentModal.data._id}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          alert('Student updated successfully');
          setStudentModal({ open: false, mode: 'edit', data: null });
          loadAdminData();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm(t('confirmDelete'))) return;
    try {
      const res = await fetch(`${API_URL}/students/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Student deleted successfully');
        loadAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleBlockStudent = async (student) => {
    const headers = { 'Authorization': `Bearer ${token}` };
    const endpoint = student.status === 'blocked' ? 'unblock' : 'block';
    
    try {
      const res = await fetch(`${API_URL}/students/${student._id}/${endpoint}`, {
        method: 'POST',
        headers
      });
      if (res.ok) {
        alert(student.status === 'blocked' ? 'Student unblocked' : 'Student blocked for 5 hours');
        loadAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ==========================================
  // BOOK METHODS
  // ==========================================
  const handleOpenBookModal = (mode, data = null) => {
    if (mode === 'create') {
      setBookForm({ title: '', author: '', level: 'Beginner', coverImageUrl: '', description: '', pagesText: '' });
    } else {
      setBookForm({
        title: data.title,
        author: data.author,
        level: data.level,
        coverImageUrl: data.coverImageUrl || '',
        description: data.description || '',
        pagesText: data.pages?.join('\n\n') || ''
      });
    }
    setBookModal({ open: true, mode, data });
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    // Split pages text into array by double newline
    const pages = bookForm.pagesText.split('\n\n').filter(p => p.trim());
    const payload = { ...bookForm, pages };
    delete payload.pagesText;

    try {
      const method = bookModal.mode === 'create' ? 'POST' : 'PUT';
      const url = bookModal.mode === 'create' ? `${API_URL}/books` : `${API_URL}/books/${bookModal.data._id}`;

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert(bookModal.mode === 'create' ? 'Book created successfully' : 'Book updated successfully');
        setBookModal({ open: false, mode: 'create', data: null });
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBook = async (id) => {
    if (!window.confirm('Delete this book?')) return;
    try {
      const res = await fetch(`${API_URL}/books/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Book deleted');
        loadAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ==========================================
  // TEST METHODS
  // ==========================================
  const handleOpenTestModal = (mode, data = null) => {
    if (mode === 'create') {
      setTestForm({ title: '', level: 'Beginner', questions: [] });
    } else {
      setTestForm({
        title: data.title,
        level: data.level,
        questions: data.questions || []
      });
    }
    setTestModal({ open: true, mode, data });
    // Reset question form
    setQuestionForm({ question: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 0, category: 'grammar' });
  };

  const handleAddQuestionToTest = () => {
    const { question, optionA, optionB, optionC, optionD, correctOption, category } = questionForm;
    if (!question || !optionA || !optionB || !optionC || !optionD) {
      alert('All question and options fields are required');
      return;
    }
    const newQ = {
      question,
      options: [optionA, optionB, optionC, optionD],
      correctOption: Number(correctOption),
      category
    };
    setTestForm(prev => ({
      ...prev,
      questions: [...prev.questions, newQ]
    }));
    // Reset question form
    setQuestionForm({ question: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 0, category: 'grammar' });
  };

  const handleRemoveQuestionFromTest = (index) => {
    setTestForm(prev => ({
      ...prev,
      questions: prev.questions.filter((_, idx) => idx !== index)
    }));
  };

  const handleTestSubmit = async (e) => {
    e.preventDefault();
    if (!testForm.questions.length) {
      alert('You must add at least one question');
      return;
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    try {
      const method = testModal.mode === 'create' ? 'POST' : 'PUT';
      const url = testModal.mode === 'create' ? `${API_URL}/tests` : `${API_URL}/tests/${testModal.data._id}`;

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(testForm)
      });
      if (res.ok) {
        alert(testModal.mode === 'create' ? 'Test created' : 'Test updated');
        setTestModal({ open: false, mode: 'create', data: null });
        loadAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteTest = async (id) => {
    if (!window.confirm('Delete this test?')) return;
    try {
      const res = await fetch(`${API_URL}/tests/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Test deleted');
        loadAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ==========================================
  // READING PASSAGE METHODS
  // ==========================================
  const handleOpenReadingModal = (mode, data = null) => {
    if (mode === 'create') {
      const templateQs = Array(25).fill(null).map((_, i) => ({
        question: `Question ${i + 1}`,
        options: ['', '', '', ''],
        correctOption: 0,
        category: 'reading'
      }));
      setReadingForm({ title: '', level: 'Beginner', passageText: '', questions: templateQs });
    } else {
      setReadingForm({
        title: data.title,
        level: data.level,
        passageText: data.passageText,
        questions: data.questions || []
      });
    }
    setActiveReadingQIndex(0);
    setReadingModal({ open: true, mode, data });
  };

  const handleReadingQChange = (field, value) => {
    const updatedQs = [...readingForm.questions];
    updatedQs[activeReadingQIndex] = {
      ...updatedQs[activeReadingQIndex],
      [field]: value
    };
    setReadingForm(prev => ({ ...prev, questions: updatedQs }));
  };

  const handleReadingQOptionChange = (optIdx, val) => {
    const updatedQs = [...readingForm.questions];
    const opts = [...updatedQs[activeReadingQIndex].options];
    opts[optIdx] = val;
    updatedQs[activeReadingQIndex] = {
      ...updatedQs[activeReadingQIndex],
      options: opts
    };
    setReadingForm(prev => ({ ...prev, questions: updatedQs }));
  };

  const handleReadingSubmit = async (e) => {
    e.preventDefault();
    if (readingForm.questions.length !== 25) {
      alert('Reading practice must contain exactly 25 questions');
      return;
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    try {
      const method = readingModal.mode === 'create' ? 'POST' : 'PUT';
      const url = readingModal.mode === 'create' ? `${API_URL}/readings` : `${API_URL}/readings/${readingModal.data._id}`;

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(readingForm)
      });
      if (res.ok) {
        alert(readingModal.mode === 'create' ? 'Reading practice created' : 'Reading practice updated');
        setReadingModal({ open: false, mode: 'create', data: null });
        loadAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteReading = async (id) => {
    if (!window.confirm('Delete this reading passage?')) return;
    try {
      const res = await fetch(`${API_URL}/readings/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Reading passage deleted');
        loadAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ==========================================
  // REWARDS SETTINGS METHODS
  // ==========================================
  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    try {
      const res = await fetch(`${API_URL}/admin/settings`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          testRewards: rewardsSettings.testRewards,
          readingReward: rewardsSettings.readingReward,
          minReadingScoreForReward: rewardsSettings.minReadingScoreForReward
        })
      });
      if (res.ok) {
        alert('Settings saved successfully');
        loadAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleResetRewards = async () => {
    if (!window.confirm(t('resetWarning'))) return;
    try {
      const res = await fetch(`${API_URL}/admin/settings/reset-rewards`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('All balances and earned money records reset.');
        loadAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ==========================================
  // NOTIFICATIONS METHODS
  // ==========================================
  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!notifForm.message) return;

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    const payload = {
      message: notifForm.message,
      type: notifForm.type,
      recipients: notifForm.type === 'selected' ? [notifForm.recipientUsername] : []
    };

    try {
      const res = await fetch(`${API_URL}/notifications`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert('Notification broadcasted');
        setNotifForm({ message: '', type: 'all', recipientUsername: '' });
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      
      {/* HEADER TABS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{t('adminPanel')}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Coordinate system configurations and live analytics</p>
        </div>

        <button onClick={loadAdminData} className="p-2.5 rounded-xl bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors">
          <RefreshCw className="w-4 h-4" /> Sync
        </button>
      </div>

      {/* ADMIN TABS NAV */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { key: 'analytics', label: t('adminAnalyticsTab'), icon: BarChart3 },
          { key: 'students', label: t('studentsTab'), icon: Users },
          { key: 'books', label: t('adminBooksTab'), icon: BookOpen },
          { key: 'tests', label: t('adminTestsTab'), icon: GraduationCap },
          { key: 'readings', label: t('adminReadingsTab'), icon: BookText },
          { key: 'rewards', label: t('adminRewardsTab'), icon: Settings },
          { key: 'notifications', label: t('adminNotificationsTab'), icon: Bell }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
                activeTab === tab.key
                  ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
                  : 'bg-white dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ANALYTICS PANEL */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-8 animate-fade-in">
          {/* Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl backdrop-blur-xl">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">{t('totalStudents')}</span>
              <span className="text-2xl font-extrabold">{analytics.totalStudents}</span>
            </div>
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl backdrop-blur-xl">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">{t('activeStudents')}</span>
              <span className="text-2xl font-extrabold text-emerald-500">{analytics.activeStudents}</span>
            </div>
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl backdrop-blur-xl">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">{t('blockedStudents')}</span>
              <span className="text-2xl font-extrabold text-red-500">{analytics.blockedStudents}</span>
            </div>
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl backdrop-blur-xl">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">{t('totalPayout')}</span>
              <span className="text-2xl font-extrabold text-emerald-400 font-mono">{analytics.totalPayout?.toLocaleString()} so'm</span>
            </div>
          </div>

          {/* Activity Log and Custom Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Live Chart/Progress bar of Payout Sources */}
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 backdrop-blur-xl flex flex-col justify-between">
              <div className="pb-4 border-b border-slate-100 dark:border-slate-850 mb-6">
                <h3 className="font-extrabold text-sm uppercase text-slate-400 tracking-wider">Reward Payout Chart</h3>
              </div>

              {/* Glass Bar Gauge Chart */}
              <div className="space-y-6 flex-grow flex flex-col justify-center">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span>Tests Rewards ({Math.round(analytics.testPayout / (analytics.totalPayout || 1) * 100)}%)</span>
                    <span className="font-mono text-blue-400">{analytics.testPayout?.toLocaleString()} so'm</span>
                  </div>
                  <div className="w-full h-3 bg-slate-200 dark:bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(analytics.testPayout / (analytics.totalPayout || 1)) * 100}%` }}></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span>Reading Rewards ({Math.round(analytics.readingPayout / (analytics.totalPayout || 1) * 100)}%)</span>
                    <span className="font-mono text-violet-400">{analytics.readingPayout?.toLocaleString()} so'm</span>
                  </div>
                  <div className="w-full h-3 bg-slate-200 dark:bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-violet-500 rounded-full" style={{ width: `${(analytics.readingPayout / (analytics.totalPayout || 1)) * 100}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-850 mt-6 text-xs text-slate-400 font-semibold flex items-center gap-1.5">
                <Info className="w-4 h-4 text-blue-500" />
                Completed tests count: {analytics.completedTests} • Violations: {analytics.violationsCount}
              </div>
            </div>

            {/* Live Activity Log */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 backdrop-blur-xl">
              <div className="pb-4 border-b border-slate-100 dark:border-slate-850 mb-4">
                <h3 className="font-extrabold text-sm uppercase text-slate-400 tracking-wider">{t('liveActivity')}</h3>
              </div>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 text-xs">
                {analytics.recentActivity?.length === 0 ? (
                  <div className="text-center py-10 text-slate-500">No activity yet.</div>
                ) : (
                  analytics.recentActivity.map((act, i) => (
                    <div key={i} className="p-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-900 rounded-2xl flex justify-between items-center">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-slate-100">{act.studentName}</span>
                        <span className="text-slate-500 dark:text-slate-400"> completed </span>
                        <span className="font-bold text-blue-400">{act.title}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-emerald-500">+{act.amount} so'm</span>
                        <span className="block text-[9px] text-slate-500">{new Date(act.date).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STUDENTS CRUD TAB */}
      {activeTab === 'students' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-lg">{t('studentsTab')}</h3>
            <button
              onClick={() => handleOpenStudentModal('create')}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all"
            >
              <UserPlus className="w-4 h-4" /> {t('addStudent')}
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm backdrop-blur-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-semibold">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 uppercase tracking-wider">
                    <th className="py-4 px-6">{t('name')}</th>
                    <th className="py-4 px-6">Phone</th>
                    <th className="py-4 px-6">{t('level')}</th>
                    <th className="py-4 px-6 text-right">Balance</th>
                    <th className="py-4 px-6">{t('studentStatus')}</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student._id} className="border-b border-slate-50 dark:border-slate-900 last:border-b-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/20">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 flex items-center justify-center overflow-hidden shrink-0 uppercase text-[10px] font-bold text-blue-500">
                            {student.avatar ? (
                              <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${student.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                              student.username.slice(0,2)
                            )}
                          </div>
                          <div>
                            <h4 className="text-slate-900 dark:text-white font-bold leading-none">{student.name}</h4>
                            <span className="text-[10px] text-slate-500 font-bold block mt-0.5">@{student.username}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-500">{student.phone || 'N/A'}</td>
                      <td className="py-4 px-6">
                        <span className="px-2 py-0.5 rounded uppercase font-extrabold text-[9px] bg-blue-500/10 text-blue-400 border border-blue-500/10">{student.level}</span>
                      </td>
                      <td className="py-4 px-6 text-right font-bold text-emerald-500 font-mono">{student.balance?.toLocaleString()} so'm</td>
                      <td className="py-4 px-6">
                        <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-extrabold border ${
                          student.status === 'active'
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                            : 'bg-red-500/10 border-red-500/20 text-red-500 animate-pulse'
                        }`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => handleToggleBlockStudent(student)}
                            title={student.status === 'blocked' ? 'Unblock' : 'Block'}
                            className={`p-2 rounded-lg border transition-colors ${
                              student.status === 'blocked'
                                ? 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/10 text-emerald-500'
                                : 'bg-red-500/10 hover:bg-red-500/20 border-red-500/10 text-red-500'
                            }`}
                          >
                            {student.status === 'blocked' ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => handleOpenStudentModal('edit', student)}
                            className="p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 text-slate-400 hover:text-white rounded-lg transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(student._id)}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/15 text-red-500 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* BOOKS CRUD TAB */}
      {activeTab === 'books' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-lg">{t('adminBooksTab')}</h3>
            <button
              onClick={() => handleOpenBookModal('create')}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" /> {t('addBook')}
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm backdrop-blur-xl">
            <table className="w-full text-left border-collapse text-xs font-semibold">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-6">{t('bookTitle')}</th>
                  <th className="py-4 px-6">{t('author')}</th>
                  <th className="py-4 px-6">{t('level')}</th>
                  <th className="py-4 px-6 text-right">Pages</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book._id} className="border-b border-slate-50 dark:border-slate-900 last:border-b-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/20">
                    <td className="py-4 px-6 text-slate-900 dark:text-white font-bold">{book.title}</td>
                    <td className="py-4 px-6 text-slate-500">{book.author}</td>
                    <td className="py-4 px-6">
                      <span className="px-2 py-0.5 rounded uppercase font-extrabold text-[9px] bg-blue-500/10 text-blue-400 border border-blue-500/10">{book.level}</span>
                    </td>
                    <td className="py-4 px-6 text-right font-mono">{book.pages?.length}</td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenBookModal('edit', book)}
                          className="p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-755 text-slate-400 hover:text-white rounded-lg transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteBook(book._id)}
                          className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/15 text-red-500 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TESTS CRUD TAB */}
      {activeTab === 'tests' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-lg">{t('adminTestsTab')}</h3>
            <button
              onClick={() => handleOpenTestModal('create')}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" /> {t('addTest')}
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm backdrop-blur-xl">
            <table className="w-full text-left border-collapse text-xs font-semibold">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Test Title</th>
                  <th className="py-4 px-6">{t('level')}</th>
                  <th className="py-4 px-6 text-right">Questions</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tests.map((test) => (
                  <tr key={test._id || test.id} className="border-b border-slate-50 dark:border-slate-900 last:border-b-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/20">
                    <td className="py-4 px-6 text-slate-900 dark:text-white font-bold">{test.title}</td>
                    <td className="py-4 px-6">
                      <span className="px-2 py-0.5 rounded uppercase font-extrabold text-[9px] bg-blue-500/10 text-blue-400 border border-blue-500/10">{test.level}</span>
                    </td>
                    <td className="py-4 px-6 text-right font-mono">{test.questions?.length}</td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenTestModal('edit', test)}
                          className="p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-755 text-slate-400 hover:text-white rounded-lg transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteTest(test._id || test.id)}
                          className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/15 text-red-500 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* READINGS CRUD TAB */}
      {activeTab === 'readings' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-lg">{t('adminReadingsTab')}</h3>
            <button
              onClick={() => handleOpenReadingModal('create')}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" /> {t('addReadingPassage')}
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm backdrop-blur-xl">
            <table className="w-full text-left border-collapse text-xs font-semibold">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Reading Passage Title</th>
                  <th className="py-4 px-6">{t('level')}</th>
                  <th className="py-4 px-6 text-right">Questions</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {readings.map((reading) => (
                  <tr key={reading._id} className="border-b border-slate-50 dark:border-slate-900 last:border-b-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/20">
                    <td className="py-4 px-6 text-slate-900 dark:text-white font-bold">{reading.title}</td>
                    <td className="py-4 px-6">
                      <span className="px-2 py-0.5 rounded uppercase font-extrabold text-[9px] bg-blue-500/10 text-blue-400 border border-blue-500/10">{reading.level}</span>
                    </td>
                    <td className="py-4 px-6 text-right font-mono">{reading.questions?.length}</td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenReadingModal('edit', reading)}
                          className="p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-755 text-slate-400 hover:text-white rounded-lg transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteReading(reading._id)}
                          className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/15 text-red-500 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REWARDS SETTINGS TAB */}
      {activeTab === 'rewards' && rewardsSettings && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
          {/* Rate config form */}
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 backdrop-blur-xl space-y-4">
            <h3 className="font-extrabold text-sm uppercase text-slate-400 tracking-wider mb-2">{t('adminRewardsTab')}</h3>
            
            <form onSubmit={handleSettingsSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400">Beginner Test (so'm)</label>
                  <input
                    type="number"
                    value={rewardsSettings.testRewards.Beginner}
                    onChange={(e) => setRewardsSettings({
                      ...rewardsSettings,
                      testRewards: { ...rewardsSettings.testRewards, Beginner: Number(e.target.value) }
                    })}
                    className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">Elementary Test (so'm)</label>
                  <input
                    type="number"
                    value={rewardsSettings.testRewards.Elementary}
                    onChange={(e) => setRewardsSettings({
                      ...rewardsSettings,
                      testRewards: { ...rewardsSettings.testRewards, Elementary: Number(e.target.value) }
                    })}
                    className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">Intermediate Test (so'm)</label>
                  <input
                    type="number"
                    value={rewardsSettings.testRewards.Intermediate}
                    onChange={(e) => setRewardsSettings({
                      ...rewardsSettings,
                      testRewards: { ...rewardsSettings.testRewards, Intermediate: Number(e.target.value) }
                    })}
                    className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400">{t('readingRewardVal')}</label>
                  <input
                    type="number"
                    value={rewardsSettings.readingReward}
                    onChange={(e) => setRewardsSettings({ ...rewardsSettings, readingReward: Number(e.target.value) })}
                    className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400">{t('minReadingScore')}</label>
                  <input
                    type="number"
                    min="0"
                    max="25"
                    value={rewardsSettings.minReadingScoreForReward}
                    onChange={(e) => setRewardsSettings({ ...rewardsSettings, minReadingScoreForReward: Number(e.target.value) })}
                    className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-[0.98]"
              >
                {t('saveSettings')}
              </button>
            </form>
          </div>

          {/* Reset / Wipe rewards logs */}
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 backdrop-blur-xl space-y-4 border-red-500/10 flex flex-col justify-between">
            <div>
              <h3 className="font-extrabold text-sm uppercase text-red-500 tracking-wider mb-2">Danger Zone</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                {t('resetWarning')}
              </p>
            </div>

            <button
              onClick={handleResetRewards}
              className="w-full py-3.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/20 font-bold text-xs rounded-xl transition-all shadow-md mt-6 active:scale-[0.98]"
            >
              {t('resetAllRewards')}
            </button>
          </div>
        </div>
      )}

      {/* BROADCAST CENTER TAB */}
      {activeTab === 'notifications' && (
        <div className="max-w-lg bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 backdrop-blur-xl">
          <h3 className="font-extrabold text-sm uppercase text-slate-400 tracking-wider mb-4">{t('adminNotificationsTab')}</h3>

          <form onSubmit={handleSendNotification} className="space-y-4 text-xs font-semibold">
            <div className="space-y-1.5">
              <label className="text-slate-400">Message Content</label>
              <textarea
                rows="4"
                required
                value={notifForm.message}
                onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
                placeholder="Type the announcement details here..."
                className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500 leading-relaxed font-medium"
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-slate-400">Recipient Scope</label>
                <select
                  value={notifForm.type}
                  onChange={(e) => setNotifForm({ ...notifForm, type: e.target.value })}
                  className="w-full bg-slate-950/45 border border-slate-800 rounded-xl p-3 text-slate-300 focus:outline-none focus:border-blue-500"
                >
                  <option value="all">{t('sendToAll')}</option>
                  <option value="selected">{t('sendToSelected')}</option>
                </select>
              </div>

              {notifForm.type === 'selected' && (
                <div className="space-y-1.5">
                  <label className="text-slate-400">Student Username</label>
                  <select
                    value={notifForm.recipientUsername}
                    onChange={(e) => setNotifForm({ ...notifForm, recipientUsername: e.target.value })}
                    required
                    className="w-full bg-slate-950/45 border border-slate-800 rounded-xl p-3 text-slate-300 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Select Student</option>
                    {students.map(s => <option key={s._id} value={s.username}>{s.name} (@{s.username})</option>)}
                  </select>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-[0.98]"
            >
              {t('send')}
            </button>
          </form>
        </div>
      )}

      {/* STUDENT FORM MODAL */}
      {studentModal.open && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-50 flex items-center justify-center p-4">
          <form onSubmit={handleStudentSubmit} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl relative animate-slide-up text-xs font-semibold">
            <button
              type="button"
              onClick={() => setStudentModal({ open: false, mode: 'create', data: null })}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-extrabold mb-4">{studentModal.mode === 'create' ? t('addStudent') : t('editStudent')}</h3>

            <div className="space-y-1.5">
              <label className="text-slate-400">Student Full Name</label>
              <input
                type="text"
                required
                value={studentForm.name}
                onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">Username</label>
              <input
                type="text"
                required
                disabled={studentModal.mode === 'edit'}
                value={studentForm.username}
                onChange={(e) => setStudentForm({ ...studentForm, username: e.target.value })}
                className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500 disabled:opacity-50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">{studentModal.mode === 'edit' ? 'New Password (Leave blank to keep current)' : 'Password'}</label>
              <input
                type="password"
                required={studentModal.mode === 'create'}
                value={studentForm.password}
                onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">Phone number</label>
              <input
                type="text"
                placeholder={t('phonePlaceholder')}
                value={studentForm.phone}
                onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-slate-400">Assigned Level</label>
                <select
                  value={studentForm.level}
                  onChange={(e) => setStudentForm({ ...studentForm, level: e.target.value })}
                  className="w-full bg-slate-950/45 border border-slate-800 rounded-xl p-3 text-slate-300 focus:outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Elementary">Elementary</option>
                  <option value="Intermediate">Intermediate</option>
                </select>
              </div>

              {studentModal.mode === 'edit' && (
                <div className="space-y-1.5">
                  <label className="text-slate-400">Balance (so'm)</label>
                  <input
                    type="number"
                    value={studentForm.balance}
                    onChange={(e) => setStudentForm({ ...studentForm, balance: Number(e.target.value) })}
                    className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-[0.98] mt-4"
            >
              {studentModal.mode === 'create' ? 'Create Student' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* BOOK FORM MODAL */}
      {bookModal.open && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-50 flex items-center justify-center p-4">
          <form onSubmit={handleBookSubmit} className="w-full max-w-lg bg-slate-900 border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl relative animate-slide-up text-xs font-semibold">
            <button
              type="button"
              onClick={() => setBookModal({ open: false, mode: 'create', data: null })}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-extrabold mb-4">{bookModal.mode === 'create' ? t('addBook') : 'Edit Book'}</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-slate-400">{t('bookTitle')}</label>
                <input
                  type="text"
                  required
                  value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                  className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-slate-400">{t('author')}</label>
                <input
                  type="text"
                  required
                  value={bookForm.author}
                  onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                  className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-slate-400">{t('difficulty')}</label>
                <select
                  value={bookForm.level}
                  onChange={(e) => setBookForm({ ...bookForm, level: e.target.value })}
                  className="w-full bg-slate-950/45 border border-slate-800 rounded-xl p-3 text-slate-300 focus:outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Elementary">Elementary</option>
                  <option value="Intermediate">Intermediate</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-slate-400">Cover Image URL</label>
                <input
                  type="text"
                  value={bookForm.coverImageUrl}
                  onChange={(e) => setBookForm({ ...bookForm, coverImageUrl: e.target.value })}
                  className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">Short Description</label>
              <textarea
                rows="2"
                value={bookForm.description}
                onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
                className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none leading-relaxed"
              ></textarea>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">{t('bookPages')}</label>
              <textarea
                rows="5"
                required
                value={bookForm.pagesText}
                onChange={(e) => setBookForm({ ...bookForm, pagesText: e.target.value })}
                placeholder="Page 1 text here...&#10;&#10;Page 2 text here...&#10;&#10;Page 3 text here..."
                className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none leading-relaxed font-medium"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-[0.98]"
            >
              {bookModal.mode === 'create' ? 'Create Book' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* TEST FORM MODAL */}
      {testModal.open && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl relative animate-slide-up text-xs font-semibold flex flex-col max-h-[90vh]">
            <button
              type="button"
              onClick={() => setTestModal({ open: false, mode: 'create', data: null })}
              className="absolute top-6 right-6 text-slate-400 hover:text-white z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-extrabold mb-4">{testModal.mode === 'create' ? t('addTest') : 'Edit Test'}</h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-y-auto pr-1">
              {/* Left Column: Test title and questions list */}
              <form onSubmit={handleTestSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Test Title</label>
                    <input
                      type="text"
                      required
                      value={testForm.title}
                      onChange={(e) => setTestForm({ ...testForm, title: e.target.value })}
                      className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Test Level</label>
                    <select
                      value={testForm.level}
                      onChange={(e) => setTestForm({ ...testForm, level: e.target.value })}
                      className="w-full bg-slate-950/45 border border-slate-800 rounded-xl p-3 text-slate-300 focus:outline-none"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Elementary">Elementary</option>
                      <option value="Intermediate">Intermediate</option>
                    </select>
                  </div>
                </div>

                {/* Added questions scroll */}
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Added Questions ({testForm.questions.length})</span>
                  <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                    {testForm.questions.map((q, idx) => (
                      <div key={idx} className="p-3 bg-slate-950/40 border border-slate-800 rounded-xl flex justify-between items-center">
                        <span className="truncate max-w-[200px] text-slate-300 font-medium">{idx + 1}. {q.question}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestionFromTest(idx)}
                          className="p-1 text-red-500 hover:bg-red-500/10 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-[0.98]"
                >
                  Save Exam
                </button>
              </form>

              {/* Right Column: Question addition builder */}
              <div className="bg-slate-950/40 border border-slate-800 p-4 rounded-2xl space-y-3.5">
                <span className="text-[10px] uppercase font-bold text-blue-500 tracking-wider">Question Builder</span>
                
                <div className="space-y-1.5">
                  <label className="text-slate-400">Question Text</label>
                  <input
                    type="text"
                    value={questionForm.question}
                    onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-slate-400">{t('option')} A</label>
                    <input
                      type="text"
                      value={questionForm.optionA}
                      onChange={(e) => setQuestionForm({ ...questionForm, optionA: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400">{t('option')} B</label>
                    <input
                      type="text"
                      value={questionForm.optionB}
                      onChange={(e) => setQuestionForm({ ...questionForm, optionB: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400">{t('option')} C</label>
                    <input
                      type="text"
                      value={questionForm.optionC}
                      onChange={(e) => setQuestionForm({ ...questionForm, optionC: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400">{t('option')} D</label>
                    <input
                      type="text"
                      value={questionForm.optionD}
                      onChange={(e) => setQuestionForm({ ...questionForm, optionD: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Correct Answer</label>
                    <select
                      value={questionForm.correctOption}
                      onChange={(e) => setQuestionForm({ ...questionForm, correctOption: Number(e.target.value) })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-slate-300"
                    >
                      <option value="0">Option A</option>
                      <option value="1">Option B</option>
                      <option value="2">Option C</option>
                      <option value="3">Option D</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Category</label>
                    <select
                      value={questionForm.category}
                      onChange={(e) => setQuestionForm({ ...questionForm, category: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-slate-300"
                    >
                      <option value="grammar">Grammar</option>
                      <option value="vocabulary">Vocabulary</option>
                      <option value="reading">Reading Comprehension</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddQuestionToTest}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-md"
                >
                  Add Question to List
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* READING FORM MODAL */}
      {readingModal.open && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-50 flex items-center justify-center p-4">
          <form onSubmit={handleReadingSubmit} className="w-full max-w-4xl bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl relative animate-slide-up text-xs font-semibold flex flex-col max-h-[90vh]">
            <button
              type="button"
              onClick={() => setReadingModal({ open: false, mode: 'create', data: null })}
              className="absolute top-6 right-6 text-slate-400 hover:text-white z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-extrabold mb-4">{readingModal.mode === 'create' ? t('addReadingPassage') : 'Edit Reading Passage'}</h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-y-auto pr-1">
              
              {/* Left Column: Details & Passage Text */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Passage Title</label>
                    <input
                      type="text"
                      required
                      value={readingForm.title}
                      onChange={(e) => setReadingForm({ ...readingForm, title: e.target.value })}
                      className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Passage Level</label>
                    <select
                      value={readingForm.level}
                      onChange={(e) => setReadingForm({ ...readingForm, level: e.target.value })}
                      className="w-full bg-slate-950/45 border border-slate-800 rounded-xl p-3 text-slate-300 focus:outline-none"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Elementary">Elementary</option>
                      <option value="Intermediate">Intermediate</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400">Passage Text content</label>
                  <textarea
                    rows="10"
                    required
                    value={readingForm.passageText}
                    onChange={(e) => setReadingForm({ ...readingForm, passageText: e.target.value })}
                    className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-white focus:outline-none leading-relaxed font-medium"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                >
                  Save Reading Passage
                </button>
              </div>

              {/* Right Column: 25 Questions Builder */}
              <div className="bg-slate-950/40 border border-slate-800 p-4 rounded-2xl space-y-4">
                <span className="text-[10px] uppercase font-bold text-blue-500 tracking-wider">Question Navigator (1 - 25)</span>
                
                {/* 25 bubbles */}
                <div className="flex flex-wrap gap-2">
                  {readingForm.questions.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveReadingQIndex(i)}
                      className={`w-7 h-7 rounded-lg font-bold text-[10px] border transition-all flex items-center justify-center ${
                        activeReadingQIndex === i
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                {/* Edit active question index */}
                <div className="border-t border-slate-800 pt-4 space-y-3.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Edit Question {activeReadingQIndex + 1}</span>

                  <div className="space-y-1.5">
                    <label className="text-slate-450">Question Prompt</label>
                    <input
                      type="text"
                      required
                      value={readingForm.questions[activeReadingQIndex]?.question || ''}
                      onChange={(e) => handleReadingQChange('question', e.target.value)}
                      className="w-full bg-slate-905 border border-slate-800 rounded-xl p-2.5 text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="space-y-1">
                      <label className="text-slate-500">Option A</label>
                      <input
                        type="text"
                        required
                        value={readingForm.questions[activeReadingQIndex]?.options[0] || ''}
                        onChange={(e) => handleReadingQOptionChange(0, e.target.value)}
                        className="w-full bg-slate-905 border border-slate-800 rounded-xl p-2 text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-500">Option B</label>
                      <input
                        type="text"
                        required
                        value={readingForm.questions[activeReadingQIndex]?.options[1] || ''}
                        onChange={(e) => handleReadingQOptionChange(1, e.target.value)}
                        className="w-full bg-slate-905 border border-slate-800 rounded-xl p-2 text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-500">Option C</label>
                      <input
                        type="text"
                        required
                        value={readingForm.questions[activeReadingQIndex]?.options[2] || ''}
                        onChange={(e) => handleReadingQOptionChange(2, e.target.value)}
                        className="w-full bg-slate-905 border border-slate-800 rounded-xl p-2 text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-500">Option D</label>
                      <input
                        type="text"
                        required
                        value={readingForm.questions[activeReadingQIndex]?.options[3] || ''}
                        onChange={(e) => handleReadingQOptionChange(3, e.target.value)}
                        className="w-full bg-slate-905 border border-slate-800 rounded-xl p-2 text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-450">Correct Option</label>
                    <select
                      value={readingForm.questions[activeReadingQIndex]?.correctOption || 0}
                      onChange={(e) => handleReadingQChange('correctOption', Number(e.target.value))}
                      className="w-full bg-slate-905 border border-slate-800 rounded-xl p-2.5 text-slate-350"
                    >
                      <option value="0">Option A</option>
                      <option value="1">Option B</option>
                      <option value="2">Option C</option>
                      <option value="3">Option D</option>
                    </select>
                  </div>
                </div>

              </div>

            </div>
          </form>
        </div>
      )}

    </div>
  );
};

export default AdminPanel;
