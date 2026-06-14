import React, { useState, useRef, useEffect } from 'react';
import type { Card as CardType } from '../types';

interface CardProps {
  card: CardType;
  onDelete: () => void;
  onUpdate: (title: string, description?: string) => void;
}

export const Card: React.FC<CardProps> = ({ card, onDelete, onUpdate }) => {
  const [editTitle, setEditTitle] = useState(card.title);
  const [editDescription, setEditDescription] = useState(card.description || '');
  
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Sync state with card prop changes
  useEffect(() => {
    setEditTitle(card.title);
    setEditDescription(card.description || '');
  }, [card]);

  const openDialog = () => {
    dialogRef.current?.showModal();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    onUpdate(editTitle.trim(), editDescription.trim() || undefined);
    closeDialog();
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering openDialog
    if (confirm('Are you sure you want to delete this card?')) {
      onDelete();
    }
  };

  // Close dialog on clicking outside of it
  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (dialog) {
      const rect = dialog.getBoundingClientRect();
      const isInDialog = (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      );
      if (!isInDialog) {
        closeDialog();
      }
    }
  };

  return (
    <>
      <div
        data-testid={`card-${card.id}`}
        onClick={openDialog}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openDialog();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`View and edit card: ${card.title}`}
        className="group relative flex flex-col justify-between p-4 mb-3 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700/60 rounded-xl shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-zinc-600 transition-all duration-200 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-blue-500/40"
      >
        <div className="flex-1 pr-6">
          <h4 className="font-semibold text-slate-800 dark:text-zinc-100 text-sm leading-snug break-words">
            {card.title}
          </h4>
          {card.description && (
            <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400 line-clamp-2 break-words leading-relaxed">
              {card.description}
            </p>
          )}
        </div>

        {/* Delete Button - visible on hover */}
        <button
          onClick={handleDeleteClick}
          aria-label="Delete card"
          className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-zinc-700/60 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-150"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>

      {/* Edit Card Native Dialog Modal */}
      <dialog
        ref={dialogRef}
        onClick={handleBackdropClick}
        className="p-0 rounded-2xl border border-slate-100 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 shadow-2xl max-w-md w-full overflow-hidden text-slate-800 dark:text-zinc-100"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-lg font-bold text-slate-800 dark:text-zinc-100">Edit Card</h3>
            <button
              onClick={closeDialog}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label htmlFor="edit-title" className="block text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                Title
              </label>
              <input
                id="edit-title"
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Enter card title..."
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white dark:bg-zinc-800 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-150"
              />
            </div>

            <div>
              <label htmlFor="edit-desc" className="block text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                Description
              </label>
              <textarea
                id="edit-desc"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Add a detailed description..."
                rows={4}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white dark:bg-zinc-800 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-150 resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={closeDialog}
                className="px-4 py-2 border border-slate-200 dark:border-zinc-700/80 rounded-xl text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 text-xs font-semibold transition-all duration-150"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-xs hover:shadow-md transition-all duration-150"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
};
