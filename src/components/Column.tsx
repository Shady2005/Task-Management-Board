import React, { useState, useRef, useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBoardStore } from '../store/boardStore';
import { Card } from './Card';

interface ColumnProps {
  columnId: string;
  index: number;
}

// CardContainer reads card state directly from the store for performance optimization
const CardContainer: React.FC<{ cardId: string }> = ({ cardId }) => {
  const card = useBoardStore((state) => state.cards[cardId]);
  const deleteCard = useBoardStore((state) => state.deleteCard);
  const updateCard = useBoardStore((state) => state.updateCard);

  if (!card) return null;

  return (
    <Card
      card={card}
      onDelete={() => deleteCard(cardId)}
      onUpdate={(title, description) => updateCard(cardId, { title, description })}
    />
  );
};

export const Column: React.FC<ColumnProps> = ({ columnId, index }) => {
  const column = useBoardStore((state) => state.columns[columnId]);
  const updateColumnTitle = useBoardStore((state) => state.updateColumnTitle);
  const deleteColumn = useBoardStore((state) => state.deleteColumn);
  const addCard = useBoardStore((state) => state.addCard);

  // Retrieve sorted card IDs for this column
  const cardIds = useBoardStore(
    useShallow((state) =>
      Object.values(state.cards)
        .filter((c) => c.columnId === columnId)
        .sort((a, b) => a.order - b.order)
        .map((c) => c.id)
    )
  );

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(column?.title || '');
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');

  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (column) {
      setTitleInput(column.title);
    }
  }, [column]);

  useEffect(() => {
    if (isEditingTitle) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [isEditingTitle]);

  if (!column) return null;

  const handleTitleSave = () => {
    const trimmed = titleInput.trim();
    if (trimmed && trimmed !== column.title) {
      updateColumnTitle(columnId, trimmed);
    }
    setIsEditingTitle(false);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTitleSave();
    } else if (e.key === 'Escape') {
      setTitleInput(column.title);
      setIsEditingTitle(false);
    }
  };

  const handleAddCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCardTitle.trim();
    if (!trimmed) return;
    addCard(columnId, trimmed);
    setNewCardTitle('');
    setShowAddCard(false);
  };

  const handleDeleteColumnClick = () => {
    if (confirm(`Are you sure you want to delete the column "${column.title}" and all of its cards?`)) {
      deleteColumn(columnId);
    }
  };

  // 8 harmonious board header colors defined in index.css
  const headerBgColors = [
    'bg-board-0',
    'bg-board-1',
    'bg-board-2',
    'bg-board-3',
    'bg-board-4',
    'bg-board-5',
    'bg-board-6',
    'bg-board-7',
  ];
  const headerBgColorClass = headerBgColors[index % headerBgColors.length];

  return (
    <div
      data-testid={`column-${columnId}`}
      className="flex flex-col flex-shrink-0 w-[300px] max-h-[85vh] bg-slate-100/70 dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800/80 rounded-2xl overflow-hidden shadow-xs"
    >
      {/* Column Header */}
      <div className="flex flex-col">
        {/* Subtle Accent Color Stripe */}
        <div className={`h-1.5 w-full ${headerBgColorClass}`} />
        
        <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 border-b border-slate-200/50 dark:border-zinc-800/60">
          <div className="flex items-center gap-2.5 max-w-[80%]">
            {isEditingTitle ? (
              <input
                ref={editInputRef}
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                onBlur={handleTitleSave}
                onKeyDown={handleTitleKeyDown}
                className="w-full px-2 py-0.5 border border-blue-500 rounded-md bg-white dark:bg-zinc-800 text-sm focus:outline-hidden text-slate-800 dark:text-zinc-100 font-semibold"
              />
            ) : (
              <h3
                onDoubleClick={() => setIsEditingTitle(true)}
                className="text-sm font-bold text-slate-700 dark:text-zinc-200 truncate cursor-pointer select-none"
                title="Double click to edit title"
              >
                {column.title}
              </h3>
            )}
            
            {/* Cards Count Badge */}
            <span className="flex-shrink-0 inline-flex items-center justify-center px-2 py-0.5 text-xxs font-extrabold text-slate-500 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 border border-slate-200/40 dark:border-zinc-700/40 rounded-full">
              {cardIds.length}
            </span>
          </div>

          <button
            onClick={handleDeleteColumnClick}
            aria-label="Delete column"
            className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all duration-150"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Card List Area */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 min-h-[50px]">
        {cardIds.map((id) => (
          <CardContainer key={id} cardId={id} />
        ))}

        {/* Inline Add Card Form */}
        {showAddCard && (
          <form onSubmit={handleAddCardSubmit} className="mb-3 p-3 bg-white dark:bg-zinc-800 border border-blue-200 dark:border-blue-900/40 rounded-xl shadow-xs">
            <input
              type="text"
              autoFocus
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="Enter title for card..."
              className="w-full px-3 py-1.5 border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs rounded-lg focus:outline-hidden focus:border-blue-500 text-slate-800 dark:text-zinc-100"
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => {
                  setShowAddCard(false);
                  setNewCardTitle('');
                }}
                className="px-2.5 py-1 border border-slate-200 dark:border-zinc-700 rounded-lg text-xxs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newCardTitle.trim()}
                className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 dark:disabled:bg-zinc-800 text-white font-semibold rounded-lg text-xxs shadow-xs transition-colors"
              >
                Add
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Column Footer: Add Card Button */}
      {!showAddCard && (
        <button
          onClick={() => setShowAddCard(true)}
          className="flex items-center justify-center gap-1.5 w-full py-3 bg-slate-50 dark:bg-zinc-900 border-t border-slate-200/50 dark:border-zinc-800/60 hover:bg-slate-100/60 dark:hover:bg-zinc-800/40 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Card
        </button>
      )}
    </div>
  );
};
