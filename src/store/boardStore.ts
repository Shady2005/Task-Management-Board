import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Card, Column } from '../types';

const DEFAULT_BOARD_ID = 'default-board';

interface BoardState {
  cards: Record<string, Card>;
  columns: Record<string, Column>;
  columnOrder: string[];
  
  addColumn: (title: string) => void;
  updateColumnTitle: (columnId: string, title: string) => void;
  deleteColumn: (columnId: string) => void;
  reorderColumns: (newColumnOrder: string[]) => void;
  
  addCard: (columnId: string, title: string, description?: string) => void;
  updateCard: (cardId: string, updates: Partial<Omit<Card, 'id' | 'columnId'>>) => void;
  deleteCard: (cardId: string) => void;
  moveCard: (cardId: string, targetColumnId: string, newIndex: number) => void;
  resetBoard: () => void;
}

const initialColumns: Record<string, Column> = {
  'col-todo': {
    id: 'col-todo',
    title: 'To Do',
    boardId: DEFAULT_BOARD_ID,
    order: 0,
  },
  'col-in-progress': {
    id: 'col-in-progress',
    title: 'In Progress',
    boardId: DEFAULT_BOARD_ID,
    order: 1,
  },
  'col-done': {
    id: 'col-done',
    title: 'Done',
    boardId: DEFAULT_BOARD_ID,
    order: 2,
  },
};

const initialColumnOrder = ['col-todo', 'col-in-progress', 'col-done'];

const initialCards: Record<string, Card> = {
  'card-1': {
    id: 'card-1',
    title: 'Welcome to your Kanban Board! 🚀',
    description: 'Double click on a column title to edit it. Drag cards between columns to change status.',
    columnId: 'col-todo',
    order: 0,
  },
  'card-2': {
    id: 'card-2',
    title: 'Create a new card',
    description: 'Click the "+" button at the bottom of any column to add a card.',
    columnId: 'col-todo',
    order: 1,
  },
  'card-3': {
    id: 'card-3',
    title: 'Design Phase 1 Zustand store',
    description: 'Implement typescript types, actions, and localstorage persistence.',
    columnId: 'col-in-progress',
    order: 0,
  },
};

export const useBoardStore = create<BoardState>()(
  persist(
    (set) => ({
      cards: initialCards,
      columns: initialColumns,
      columnOrder: initialColumnOrder,

      addColumn: (title: string) =>
        set((state) => {
          const id = crypto.randomUUID();
          const order = state.columnOrder.length;
          const newColumn: Column = {
            id,
            title,
            boardId: DEFAULT_BOARD_ID,
            order,
          };
          return {
            columns: { ...state.columns, [id]: newColumn },
            columnOrder: [...state.columnOrder, id],
          };
        }),

      updateColumnTitle: (columnId: string, title: string) =>
        set((state) => {
          if (!state.columns[columnId]) return {};
          return {
            columns: {
              ...state.columns,
              [columnId]: { ...state.columns[columnId], title },
            },
          };
        }),

      deleteColumn: (columnId: string) =>
        set((state) => {
          const { [columnId]: _, ...remainingColumns } = state.columns;
          const remainingColumnOrder = state.columnOrder.filter((id) => id !== columnId);
          
          // Re-index remaining columns' order
          const updatedColumns = { ...remainingColumns };
          remainingColumnOrder.forEach((id, idx) => {
            if (updatedColumns[id]) {
              updatedColumns[id] = { ...updatedColumns[id], order: idx };
            }
          });

          // Delete cards belonging to deleted column
          const remainingCards = Object.fromEntries(
            Object.entries(state.cards).filter(([_, card]) => card.columnId !== columnId)
          );

          return {
            columns: updatedColumns,
            columnOrder: remainingColumnOrder,
            cards: remainingCards,
          };
        }),

      reorderColumns: (newColumnOrder: string[]) =>
        set((state) => {
          const updatedColumns = { ...state.columns };
          newColumnOrder.forEach((id, idx) => {
            if (updatedColumns[id]) {
              updatedColumns[id] = { ...updatedColumns[id], order: idx };
            }
          });
          return {
            columnOrder: newColumnOrder,
            columns: updatedColumns,
          };
        }),

      addCard: (columnId: string, title: string, description?: string) =>
        set((state) => {
          const id = crypto.randomUUID();
          const colCardsCount = Object.values(state.cards).filter(
            (c) => c.columnId === columnId
          ).length;

          const newCard: Card = {
            id,
            title,
            description,
            columnId,
            order: colCardsCount,
          };

          return {
            cards: { ...state.cards, [id]: newCard },
          };
        }),

      updateCard: (cardId: string, updates: Partial<Omit<Card, 'id' | 'columnId'>>) =>
        set((state) => {
          if (!state.cards[cardId]) return {};
          return {
            cards: {
              ...state.cards,
              [cardId]: { ...state.cards[cardId], ...updates },
            },
          };
        }),

      deleteCard: (cardId: string) =>
        set((state) => {
          const cardToDelete = state.cards[cardId];
          if (!cardToDelete) return {};

          const { [cardId]: _, ...remainingCards } = state.cards;
          
          // Re-index remaining cards in the same column
          const columnId = cardToDelete.columnId;
          const colCards = Object.values(remainingCards)
            .filter((c) => c.columnId === columnId)
            .sort((a, b) => a.order - b.order);

          const updatedCards = { ...remainingCards };
          colCards.forEach((c, idx) => {
            updatedCards[c.id] = { ...updatedCards[c.id], order: idx };
          });

          return {
            cards: updatedCards,
          };
        }),

      moveCard: (cardId: string, targetColumnId: string, newIndex: number) =>
        set((state) => {
          const card = state.cards[cardId];
          if (!card) return {};
          
          const sourceColumnId = card.columnId;
          const updatedCards = { ...state.cards };

          // Get and sort source cards excluding the moved card
          const sourceCards = Object.values(updatedCards)
            .filter((c) => c.columnId === sourceColumnId && c.id !== cardId)
            .sort((a, b) => a.order - b.order);

          if (sourceColumnId === targetColumnId) {
            // Reordering inside the same column
            sourceCards.splice(newIndex, 0, card);
            sourceCards.forEach((c, idx) => {
              updatedCards[c.id] = { ...updatedCards[c.id], order: idx };
            });
          } else {
            // Moving to a different column
            const targetCards = Object.values(updatedCards)
              .filter((c) => c.columnId === targetColumnId)
              .sort((a, b) => a.order - b.order);

            // Update columnId of target card
            const updatedCard = { ...card, columnId: targetColumnId };
            updatedCards[cardId] = updatedCard;

            // Splice target card into target cards list
            targetCards.splice(newIndex, 0, updatedCard);

            // Re-order both arrays
            sourceCards.forEach((c, idx) => {
              updatedCards[c.id] = { ...updatedCards[c.id], order: idx };
            });
            targetCards.forEach((c, idx) => {
              updatedCards[c.id] = { ...updatedCards[c.id], order: idx };
            });
          }

          return {
            cards: updatedCards,
          };
        }),

      resetBoard: () =>
        set({
          cards: initialCards,
          columns: initialColumns,
          columnOrder: initialColumnOrder,
        }),
    }),
    {
      name: 'task-management-board-store',
      version: 1,
      migrate: (persistedState: any, version: number) => {
        if (version === 0) {
          // Version migration logic if needed in the future
        }
        return persistedState as BoardState;
      },
    }
  )
);
