import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { API_URL } from '../context/AuthContext';
import { BookOpen, User, ChevronRight, ChevronLeft, Award } from 'lucide-react';

const Books = () => {
  const { token, updateUser } = useAuth();
  const { t } = useLanguage();
  
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [filterLevel, setFilterLevel] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  // Fetch books from server
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await fetch(`${API_URL}/books`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setBooks(data);
        }
      } catch (e) {
        console.error('Failed to fetch books:', e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBooks();
  }, [token]);

  const handleOpenReader = (book) => {
    setSelectedBook(book);
    setCurrentPage(0);
    setIsCompleted(false);
  };

  const handleNextPage = () => {
    if (currentPage < selectedBook.pages.length - 1) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const handleFinishBook = async () => {
    try {
      const response = await fetch(`${API_URL}/books/${selectedBook._id}/complete`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        // Update user state locally
        updateUser({ booksRead: data.booksRead });
        setIsCompleted(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Filter books based on active filterLevel
  const filteredBooks = books.filter(book => filterLevel === 'All' || book.level === filterLevel);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* HEADER SECTION */}
      {!selectedBook && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">{t('booksTitle')}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{t('booksSubtitle')}</p>
          </div>

          {/* Level Filter Tabs */}
          <div className="flex bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1">
            {['All', 'Beginner', 'Elementary', 'Intermediate'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setFilterLevel(lvl)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  filterLevel === lvl
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {lvl === 'All' ? 'All' : lvl}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* BOOKS LIST VIEW */}
      {!selectedBook && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBooks.map((book) => (
            <div key={book._id} className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm backdrop-blur-xl flex flex-col justify-between hover:border-blue-500/40 dark:hover:border-blue-500/20 transition-all group">
              <div>
                {/* Cover Image */}
                <div className="aspect-[4/3] rounded-2xl bg-slate-100 dark:bg-slate-950 overflow-hidden mb-4 border border-slate-200 dark:border-slate-800 relative">
                  {book.coverImageUrl ? (
                    <img src={book.coverImageUrl} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500">
                      <BookOpen className="w-12 h-12" />
                    </div>
                  )}
                  <span className={`absolute top-3 left-3 px-2.5 py-1 text-[9px] font-extrabold tracking-wider rounded-lg uppercase ${
                    book.level === 'Beginner' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                    book.level === 'Elementary' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                    'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'
                  }`}>
                    {book.level}
                  </span>
                </div>

                <h3 className="font-extrabold text-base mb-1 truncate text-slate-900 dark:text-white">{book.title}</h3>
                <p className="text-xs text-slate-400 mb-3 flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> {book.author}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mb-6 font-medium leading-relaxed">
                  {book.description}
                </p>
              </div>

              <button
                onClick={() => handleOpenReader(book)}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 hover:text-blue-500 dark:hover:text-blue-400 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700/50"
              >
                <BookOpen className="w-4 h-4" />
                {t('readBook')}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* INTERACTIVE READER VIEW */}
      {selectedBook && (
        <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-xl relative">
          
          {/* Close Reader */}
          <button
            onClick={() => setSelectedBook(null)}
            className="absolute top-6 right-6 p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5 inline mr-0.5" /> Back
          </button>

          {/* Book Details Header */}
          <div className="mb-6 pb-4 border-b border-slate-100 dark:border-slate-850">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-1 pr-16">{selectedBook.title}</h2>
            <span className="text-xs text-slate-400 font-semibold">{t('author')}: {selectedBook.author} • {t('difficulty')}: {selectedBook.level}</span>
          </div>

          {/* Reader Content Pages */}
          {!isCompleted ? (
            <div className="space-y-8">
              {/* Page text */}
              <div className="min-h-[200px] text-slate-800 dark:text-slate-200 text-sm leading-8 font-medium font-serif bg-slate-50 dark:bg-slate-950/40 p-6 rounded-2xl border border-slate-100 dark:border-slate-900/50 whitespace-pre-line select-none">
                {selectedBook.pages[currentPage]}
              </div>

              {/* Navigation Controls */}
              <div className="flex items-center justify-between pt-4">
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 0}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-all disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronLeft className="w-4 h-4 inline mr-1" />
                  {t('prevPage')}
                </button>

                <span className="text-xs text-slate-400 font-bold">
                  {t('page')} {currentPage + 1} / {selectedBook.pages.length}
                </span>

                {currentPage < selectedBook.pages.length - 1 ? (
                  <button
                    onClick={handleNextPage}
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all"
                  >
                    {t('nextPage')}
                    <ChevronRight className="w-4 h-4 inline ml-1" />
                  </button>
                ) : (
                  <button
                    onClick={handleFinishBook}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md shadow-emerald-500/20"
                  >
                    {t('finishBook')}
                  </button>
                )}
              </div>
            </div>
          ) : (
            // Completion View
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-5 animate-slide-up">
              <div className="w-16 h-16 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center border border-emerald-500/20 shadow-lg shadow-emerald-500/10">
                <Award className="w-9 h-9" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Book Completed!</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold max-w-sm">
                  {t('bookCompletedMsg')}
                </p>
              </div>
              <button
                onClick={() => setSelectedBook(null)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all"
              >
                Back to Library
              </button>
            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default Books;
