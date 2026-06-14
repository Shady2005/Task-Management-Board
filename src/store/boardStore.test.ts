import { describe, it, expect, beforeEach } from 'vitest';
import { useBoardStore } from './boardStore';

const initialTestState = {
  cards: {
    'card-1': {
      id: 'card-1',
      title: 'Card 1',
      description: 'Desc 1',
      columnId: 'col-1',
      order: 0,
    },
    'card-2': {
      id: 'card-2',
      title: 'Card 2',
      description: 'Desc 2',
      columnId: 'col-1',
      order: 1,
    },
    'card-3': {
      id: 'card-3',
      title: 'Card 3',
      description: 'Desc 3',
      columnId: 'col-2',
      order: 0,
    },
  },
  columns: {
    'col-1': {
      id: 'col-1',
      title: 'Column 1',
      boardId: 'default-board',
      order: 0,
    },
    'col-2': {
      id: 'col-2',
      title: 'Column 2',
      boardId: 'default-board',
      order: 1,
    },
  },
  columnOrder: ['col-1', 'col-2'],
};

describe('Zustand Board Store Actions', () => {
  beforeEach(() => {
    // Reset state before each test
    useBoardStore.setState(JSON.parse(JSON.stringify(initialTestState)));
  });

  describe('Column Actions', () => {
    it('adds a column successfully', () => {
      const store = useBoardStore.getState();
      store.addColumn('Column 3');

      const updatedState = useBoardStore.getState();
      expect(updatedState.columnOrder.length).toBe(3);
      
      const newColId = updatedState.columnOrder[2];
      expect(updatedState.columns[newColId]).toBeDefined();
      expect(updatedState.columns[newColId].title).toBe('Column 3');
      expect(updatedState.columns[newColId].order).toBe(2);
    });

    it('updates column title successfully', () => {
      const store = useBoardStore.getState();
      store.updateColumnTitle('col-1', 'New Title 1');

      const updatedState = useBoardStore.getState();
      expect(updatedState.columns['col-1'].title).toBe('New Title 1');
    });

    it('does not update title for a non-existent column', () => {
      const store = useBoardStore.getState();
      store.updateColumnTitle('non-existent-col', 'New Title');

      const updatedState = useBoardStore.getState();
      expect(updatedState.columns['non-existent-col']).toBeUndefined();
    });

    it('deletes a column and its cards, and reorders remaining columns', () => {
      const store = useBoardStore.getState();
      store.deleteColumn('col-1');

      const updatedState = useBoardStore.getState();
      // col-1 columns and cards should be gone
      expect(updatedState.columns['col-1']).toBeUndefined();
      expect(updatedState.columnOrder).toEqual(['col-2']);
      expect(updatedState.columns['col-2'].order).toBe(0); // reordered
      
      // cards in col-1 should be deleted
      expect(updatedState.cards['card-1']).toBeUndefined();
      expect(updatedState.cards['card-2']).toBeUndefined();
      
      // card-3 in col-2 should remain
      expect(updatedState.cards['card-3']).toBeDefined();
    });

    it('reorders columns and updates their order properties', () => {
      const store = useBoardStore.getState();
      store.reorderColumns(['col-2', 'col-1']);

      const updatedState = useBoardStore.getState();
      expect(updatedState.columnOrder).toEqual(['col-2', 'col-1']);
      expect(updatedState.columns['col-2'].order).toBe(0);
      expect(updatedState.columns['col-1'].order).toBe(1);
    });
  });

  describe('Card Actions', () => {
    it('adds a card to a column', () => {
      const store = useBoardStore.getState();
      store.addCard('col-1', 'Card 4', 'Desc 4');

      const updatedState = useBoardStore.getState();
      const col1Cards = Object.values(updatedState.cards).filter(
        c => c.columnId === 'col-1'
      );
      expect(col1Cards.length).toBe(3);
      
      const addedCard = col1Cards.find(c => c.title === 'Card 4');
      expect(addedCard).toBeDefined();
      expect(addedCard?.description).toBe('Desc 4');
      expect(addedCard?.order).toBe(2); // col-1 had card-1 (order 0) and card-2 (order 1)
    });

    it('updates a card', () => {
      const store = useBoardStore.getState();
      store.updateCard('card-1', { title: 'Updated Card 1', description: 'Updated Desc 1' });

      const updatedState = useBoardStore.getState();
      expect(updatedState.cards['card-1'].title).toBe('Updated Card 1');
      expect(updatedState.cards['card-1'].description).toBe('Updated Desc 1');
    });

    it('does not update a non-existent card', () => {
      const store = useBoardStore.getState();
      store.updateCard('non-existent-card', { title: 'No Change' });

      const updatedState = useBoardStore.getState();
      expect(updatedState.cards['non-existent-card']).toBeUndefined();
    });

    it('deletes a card and reorders the remaining cards in the column', () => {
      const store = useBoardStore.getState();
      store.deleteCard('card-1');

      const updatedState = useBoardStore.getState();
      expect(updatedState.cards['card-1']).toBeUndefined();
      
      // card-2 should now be order 0 in col-1
      expect(updatedState.cards['card-2']).toBeDefined();
      expect(updatedState.cards['card-2'].order).toBe(0);
    });

    it('does not crash when deleting a non-existent card', () => {
      const store = useBoardStore.getState();
      store.deleteCard('non-existent-card');

      const updatedState = useBoardStore.getState();
      expect(Object.keys(updatedState.cards).length).toBe(3);
    });
  });

  describe('moveCard Action', () => {
    it('moves a card to a different column and reorders both columns', () => {
      const store = useBoardStore.getState();
      // Move card-2 (col-1, order 1) to col-2 at index 0 (before card-3)
      store.moveCard('card-2', 'col-2', 0);

      const updatedState = useBoardStore.getState();
      
      // Check card-2 status
      expect(updatedState.cards['card-2'].columnId).toBe('col-2');
      expect(updatedState.cards['card-2'].order).toBe(0);
      
      // Check card-3 status (should be pushed to order 1)
      expect(updatedState.cards['card-3'].order).toBe(1);

      // Check remaining source card-1 (should remain order 0)
      expect(updatedState.cards['card-1'].order).toBe(0);
    });

    it('reorders a card within the same column', () => {
      const store = useBoardStore.getState();
      // Move card-1 (order 0) to index 1 (after card-2)
      store.moveCard('card-1', 'col-1', 1);

      const updatedState = useBoardStore.getState();
      
      expect(updatedState.cards['card-1'].order).toBe(1);
      expect(updatedState.cards['card-2'].order).toBe(0);
    });

    it('does not crash or modify when moving a non-existent card', () => {
      const store = useBoardStore.getState();
      store.moveCard('non-existent-card', 'col-2', 0);

      const updatedState = useBoardStore.getState();
      expect(Object.keys(updatedState.cards).length).toBe(3);
    });
  });

  describe('Board Reset and Migration', () => {
    it('resets the board to initial onboarding state', () => {
      const store = useBoardStore.getState();
      // Add custom items
      store.addColumn('Custom Col');
      store.addCard('col-2', 'Custom Card');
      
      // Reset
      store.resetBoard();
      
      const resetState = useBoardStore.getState();
      // Should have default 3 columns
      expect(resetState.columnOrder).toEqual(['col-todo', 'col-in-progress', 'col-done']);
      expect(resetState.columns['col-todo'].title).toBe('To Do');
      expect(resetState.cards['card-1'].title).toBe('Welcome to your Kanban Board! 🚀');
    });

    it('runs the persist migrate function correctly', () => {
      const persistOptions = (useBoardStore as any).persist?.getOptions();
      expect(persistOptions).toBeDefined();
      expect(persistOptions.version).toBe(1);
      
      const migrate = persistOptions.migrate;
      expect(migrate).toBeDefined();
      
      const dummyState = { cards: { 'dummy': {} } };
      const migrated = migrate(dummyState, 0);
      expect(migrated).toEqual(dummyState);
    });
  });
});
