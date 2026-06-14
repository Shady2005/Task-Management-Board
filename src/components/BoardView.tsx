import React, { useState, useEffect } from 'react';
import { useBoardStore } from '../store/boardStore';
import { Column } from './Column';

export const BoardView: React.FC = () => {
  const columnOrder = useBoardStore((state) => state.columnOrder);
  const addColumn = useBoardStore((state) => state.addColumn);
  const resetBoard = useBoardStore((state) => state.resetBoard);

  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Apply dark mode theme class to html element
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const handleAddColumnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newColumnTitle.trim();
    if (!trimmed) return;
    addColumn(trimmed);
    setNewColumnTitle('');
    setIsAddingColumn(false);
  };

  const handleResetClick = () => {
    if (confirm('Are you sure you want to reset the board? This will restore the onboarding columns and cards.')) {
      resetBoard();
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 transition-colors duration-200">
      {/* Board Header */}
      <header className="flex-shrink-0 flex items-center justify-between px-6 py-4.5 bg-white dark:bg-zinc-900/90 border-b border-slate-200/60 dark:border-zinc-800/80 backdrop-blur-md sticky top-0 z-10 shadow-xs">
        <div className="flex items-center gap-3">
          {/* Board Icon */}
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-blue-600/10 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-800 dark:text-zinc-100 m-0">Task Board</h1>
            <p className="text-xxs text-slate-400 dark:text-zinc-500 font-medium">Production-grade agile management</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleResetClick}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 rounded-xl text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-200 transition-all cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H18.2" />
            </svg>
            Reset Board
          </button>
          
          {/* Theme Toggle Button */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle theme"
            className="p-2 rounded-xl border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-200 transition-all cursor-pointer"
          >
            {darkMode ? (
              <svg className="w-4 h-4 fill-amber-400 text-amber-400" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 7a5 5 0 100 10 5 5 0 000-10z" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-slate-500 fill-slate-500" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Main Board View Container */}
      <main className="flex-1 overflow-x-auto overflow-y-hidden px-6 py-6 scroll-smooth">
        <div className="flex gap-5 items-start h-full pb-4">
          {/* Column List */}
          {columnOrder.map((id, index) => (
            <Column key={id} columnId={id} index={index} />
          ))}

          {/* Add Column Interactive Wrapper */}
          <div className="flex-shrink-0 w-[300px]">
            {isAddingColumn ? (
              <form
                onSubmit={handleAddColumnSubmit}
                className="p-4 bg-white dark:bg-zinc-900 border border-blue-200 dark:border-blue-900/40 rounded-2xl shadow-sm space-y-3"
              >
                <input
                  type="text"
                  autoFocus
                  required
                  value={newColumnTitle}
                  onChange={(e) => setNewColumnTitle(e.target.value)}
                  placeholder="Enter column title..."
                  className="w-full px-3 py-2 border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs rounded-xl focus:outline-hidden focus:border-blue-500 text-slate-800 dark:text-zinc-100 font-semibold"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingColumn(false);
                      setNewColumnTitle('');
                    }}
                    className="px-3 py-1.5 border border-slate-200 dark:border-zinc-700 rounded-xl text-xxs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-xxs shadow-xs transition-colors"
                  >
                    Add Column
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => setIsAddingColumn(true)}
                className="flex items-center justify-center gap-2 w-full py-4 bg-slate-100/40 dark:bg-zinc-900/30 hover:bg-slate-100/80 dark:hover:bg-zinc-900/60 border border-dashed border-slate-300 dark:border-zinc-800 rounded-2xl text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-200 transition-all cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create New Column
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
