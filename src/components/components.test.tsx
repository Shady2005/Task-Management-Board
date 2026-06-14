import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Card } from './Card';
import { Column } from './Column';
import { BoardView } from './BoardView';
import { useBoardStore } from '../store/boardStore';

// Initial state to seed the Zustand store before tests
const initialTestState = {
  cards: {
    'card-1': {
      id: 'card-1',
      title: 'Card 1',
      description: 'Card 1 Description',
      columnId: 'col-1',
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
  },
  columnOrder: ['col-1'],
};

describe('React Components', () => {
  beforeEach(() => {
    // Reset the store state before each test
    useBoardStore.setState(JSON.parse(JSON.stringify(initialTestState)));
    // Mock confirmation dialog by default to true
    window.confirm = vi.fn(() => true);
  });

  describe('Card Component', () => {
    const cardData = {
      id: 'card-1',
      title: 'Test Card Title',
      description: 'Test Description text',
      columnId: 'col-1',
      order: 0,
    };

    it('renders card title and description correctly', () => {
      const mockDelete = vi.fn();
      const mockUpdate = vi.fn();

      const { container } = render(<Card card={cardData} onDelete={mockDelete} onUpdate={mockUpdate} />);

      expect(screen.getByText('Test Card Title')).toBeInTheDocument();
      
      const descElement = container.querySelector('p');
      expect(descElement).toBeInTheDocument();
      expect(descElement?.textContent).toBe('Test Description text');
    });

    it('renders card title without description correctly', () => {
      const mockDelete = vi.fn();
      const mockUpdate = vi.fn();
      const cardNoDesc = { ...cardData, description: undefined };

      const { container } = render(<Card card={cardNoDesc} onDelete={mockDelete} onUpdate={mockUpdate} />);

      expect(screen.getByText('Test Card Title')).toBeInTheDocument();
      const descElement = container.querySelector('p');
      expect(descElement).toBeNull();
    });

    it('has correct accessibility properties', () => {
      const mockDelete = vi.fn();
      const mockUpdate = vi.fn();

      render(<Card card={cardData} onDelete={mockDelete} onUpdate={mockUpdate} />);

      const cardWrapper = screen.getByTestId('card-card-1');
      expect(cardWrapper).toHaveAttribute('role', 'button');
      expect(cardWrapper).toHaveAttribute('tabIndex', '0');
      expect(cardWrapper).toHaveAttribute('aria-label', 'View and edit card: Test Card Title');
    });

    it('triggers onDelete when the delete button is clicked and confirmed', () => {
      const mockDelete = vi.fn();
      const mockUpdate = vi.fn();

      render(<Card card={cardData} onDelete={mockDelete} onUpdate={mockUpdate} />);

      const deleteButton = screen.getByRole('button', { name: /delete card/i });
      fireEvent.click(deleteButton);

      expect(window.confirm).toHaveBeenCalled();
      expect(mockDelete).toHaveBeenCalled();
    });

    it('does not trigger onDelete when the delete button is clicked and cancelled', () => {
      const mockDelete = vi.fn();
      const mockUpdate = vi.fn();
      window.confirm = vi.fn(() => false); // cancel deletion

      render(<Card card={cardData} onDelete={mockDelete} onUpdate={mockUpdate} />);

      const deleteButton = screen.getByRole('button', { name: /delete card/i });
      fireEvent.click(deleteButton);

      expect(window.confirm).toHaveBeenCalled();
      expect(mockDelete).not.toHaveBeenCalled();
    });

    it('opens dialog on click and triggers onUpdate when saving changes', () => {
      const mockDelete = vi.fn();
      const mockUpdate = vi.fn();

      render(<Card card={cardData} onDelete={mockDelete} onUpdate={mockUpdate} />);

      // Click card to open edit modal
      const cardWrapper = screen.getByTestId('card-card-1');
      fireEvent.click(cardWrapper);

      // Edit dialog should contain title input
      const input = screen.getByPlaceholderText(/enter card title.../i) as HTMLInputElement;
      expect(input).toBeInTheDocument();
      expect(input.value).toBe('Test Card Title');

      // Edit description
      const textarea = screen.getByPlaceholderText(/add a detailed description.../i) as HTMLTextAreaElement;
      fireEvent.change(textarea, { target: { value: 'New Updated Description' } });

      // Save changes
      const saveButton = screen.getByRole('button', { name: /save changes/i });
      fireEvent.click(saveButton);

      expect(mockUpdate).toHaveBeenCalledWith('Test Card Title', 'New Updated Description');
    });

    it('does not trigger onUpdate when trying to save with an empty title', () => {
      const mockDelete = vi.fn();
      const mockUpdate = vi.fn();

      render(<Card card={cardData} onDelete={mockDelete} onUpdate={mockUpdate} />);

      const cardWrapper = screen.getByTestId('card-card-1');
      fireEvent.click(cardWrapper);

      const input = screen.getByPlaceholderText(/enter card title.../i) as HTMLInputElement;
      fireEvent.change(input, { target: { value: '  ' } }); // empty title

      const saveButton = screen.getByRole('button', { name: /save changes/i });
      fireEvent.click(saveButton);

      expect(mockUpdate).not.toHaveBeenCalled();
    });

    it('triggers openDialog on Enter and Space keys', () => {
      const mockDelete = vi.fn();
      const mockUpdate = vi.fn();

      render(<Card card={cardData} onDelete={mockDelete} onUpdate={mockUpdate} />);

      const cardWrapper = screen.getByTestId('card-card-1');
      
      // Press Enter
      fireEvent.keyDown(cardWrapper, { key: 'Enter', code: 'Enter' });
      expect(screen.getByPlaceholderText(/enter card title.../i)).toBeInTheDocument();
      
      // Press Escape to close it
      const cancelBtn = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelBtn);

      // Press Space
      fireEvent.keyDown(cardWrapper, { key: ' ', code: 'Space' });
      expect(screen.getByPlaceholderText(/enter card title.../i)).toBeInTheDocument();
    });

    it('does not trigger openDialog on other key presses', () => {
      const mockDelete = vi.fn();
      const mockUpdate = vi.fn();

      render(<Card card={cardData} onDelete={mockDelete} onUpdate={mockUpdate} />);

      const cardWrapper = screen.getByTestId('card-card-1');
      fireEvent.keyDown(cardWrapper, { key: 'ArrowDown', code: 'ArrowDown' });
      
      const dialog = screen.getByRole('dialog', { hidden: true });
      expect(dialog).not.toHaveAttribute('open');
    });

    it('closes dialog on backdrop click', () => {
      const mockDelete = vi.fn();
      const mockUpdate = vi.fn();

      render(<Card card={cardData} onDelete={mockDelete} onUpdate={mockUpdate} />);

      const cardWrapper = screen.getByTestId('card-card-1');
      fireEvent.click(cardWrapper);

      const dialog = screen.getByRole('dialog', { hidden: true });
      expect(dialog).toHaveAttribute('open');

      // Mock client coordinates to be outside the dialog boundaries (e.g. at 0, 0)
      // JSDOM getBoundingClientRect returns all zeros by default, so clientX=100 clientY=100 is "outside" if we mock it, or we can just mock getBoundingClientRect
      dialog.getBoundingClientRect = () => ({
        top: 50,
        left: 50,
        right: 200,
        bottom: 200,
        width: 150,
        height: 150,
        x: 50,
        y: 50,
        toJSON: () => {}
      });

      // Click outside at (10, 10)
      fireEvent.click(dialog, { clientX: 10, clientY: 10 });
      expect(dialog).not.toHaveAttribute('open');
    });

    it('does not close dialog on clicking inside the dialog box', () => {
      const mockDelete = vi.fn();
      const mockUpdate = vi.fn();

      render(<Card card={cardData} onDelete={mockDelete} onUpdate={mockUpdate} />);

      const cardWrapper = screen.getByTestId('card-card-1');
      fireEvent.click(cardWrapper);

      const dialog = screen.getByRole('dialog', { hidden: true });
      dialog.getBoundingClientRect = () => ({
        top: 50,
        left: 50,
        right: 200,
        bottom: 200,
        width: 150,
        height: 150,
        x: 50,
        y: 50,
        toJSON: () => {}
      });

      // Click inside at (100, 100)
      fireEvent.click(dialog, { clientX: 100, clientY: 100 });
      expect(dialog).toHaveAttribute('open');
    });
  });

  describe('Column Component', () => {
    it('renders column title and card count badge', () => {
      render(<Column columnId="col-1" index={0} />);

      expect(screen.getByText('Column 1')).toBeInTheDocument();
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('Card 1')).toBeInTheDocument();
    });

    it('allows editing the column title via double-click and keydown Enter', () => {
      render(<Column columnId="col-1" index={0} />);

      const titleHeader = screen.getByText('Column 1');
      fireEvent.doubleClick(titleHeader);

      const input = screen.getByRole('textbox') as HTMLInputElement;
      expect(input).toBeInTheDocument();
      
      fireEvent.change(input, { target: { value: 'New Column Title' } });
      fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

      expect(useBoardStore.getState().columns['col-1'].title).toBe('New Column Title');
    });

    it('cancels editing the column title on keydown Escape', () => {
      render(<Column columnId="col-1" index={0} />);

      const titleHeader = screen.getByText('Column 1');
      fireEvent.doubleClick(titleHeader);

      const input = screen.getByRole('textbox') as HTMLInputElement;
      fireEvent.change(input, { target: { value: 'Temporary Title' } });
      fireEvent.keyDown(input, { key: 'Escape', code: 'Escape' });

      // Title should not change in store
      expect(useBoardStore.getState().columns['col-1'].title).toBe('Column 1');
      expect(screen.queryByRole('textbox')).toBeNull();
    });

    it('displays and handles the add-card form', () => {
      render(<Column columnId="col-1" index={0} />);

      const addCardButton = screen.getByRole('button', { name: /add card/i });
      fireEvent.click(addCardButton);

      const input = screen.getByPlaceholderText(/enter title for card/i);
      expect(input).toBeInTheDocument();

      fireEvent.change(input, { target: { value: 'New Test Card' } });
      const submitButton = screen.getByRole('button', { name: /^add$/i });
      fireEvent.click(submitButton);

      const cards = Object.values(useBoardStore.getState().cards);
      const newCard = cards.find(c => c.title === 'New Test Card');
      expect(newCard).toBeDefined();
    });

    it('cancels the add card form when cancel button is clicked', () => {
      render(<Column columnId="col-1" index={0} />);

      const addCardButton = screen.getByRole('button', { name: /add card/i });
      fireEvent.click(addCardButton);

      const cancelBtn = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelBtn);

      expect(screen.queryByPlaceholderText(/enter title for card/i)).toBeNull();
    });

    it('does not trigger deleteColumn when confirm is cancelled', () => {
      window.confirm = vi.fn(() => false);
      render(<Column columnId="col-1" index={0} />);

      const deleteColBtn = screen.getByRole('button', { name: /delete column/i });
      fireEvent.click(deleteColBtn);

      expect(useBoardStore.getState().columns['col-1']).toBeDefined();
    });
  });

  describe('BoardView Component', () => {
    it('renders board header, theme toggle, and columns', () => {
      render(<BoardView />);

      expect(screen.getByText('Task Board')).toBeInTheDocument();
      expect(screen.getByText('Column 1')).toBeInTheDocument();
    });

    it('toggles dark mode theme on theme button click', () => {
      render(<BoardView />);

      const toggleButton = screen.getByRole('button', { name: /theme/i });
      fireEvent.click(toggleButton);

      expect(document.documentElement.classList.contains('dark')).toBe(true);

      fireEvent.click(toggleButton);
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('allows adding a new column', () => {
      render(<BoardView />);

      const createColBtn = screen.getByRole('button', { name: /create new column/i });
      fireEvent.click(createColBtn);

      const input = screen.getByPlaceholderText(/enter column title/i);
      expect(input).toBeInTheDocument();

      fireEvent.change(input, { target: { value: 'Column 2' } });
      const submitBtn = screen.getByRole('button', { name: /add column/i });
      fireEvent.click(submitBtn);

      expect(useBoardStore.getState().columnOrder.length).toBe(2);
    });

    it('cancels adding a column when cancel button is clicked', () => {
      render(<BoardView />);

      const createColBtn = screen.getByRole('button', { name: /create new column/i });
      fireEvent.click(createColBtn);

      const cancelBtn = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelBtn);

      expect(screen.queryByPlaceholderText(/enter column title/i)).toBeNull();
    });

    it('triggers resetBoard action when confirmed', () => {
      render(<BoardView />);

      const resetBtn = screen.getByRole('button', { name: /reset board/i });
      fireEvent.click(resetBtn);

      expect(window.confirm).toHaveBeenCalled();
      // Should reset to default onboarding columns
      expect(useBoardStore.getState().columnOrder).toEqual(['col-todo', 'col-in-progress', 'col-done']);
    });

    it('does not trigger resetBoard action when cancelled', () => {
      window.confirm = vi.fn(() => false);
      render(<BoardView />);

      const resetBtn = screen.getByRole('button', { name: /reset board/i });
      fireEvent.click(resetBtn);

      expect(window.confirm).toHaveBeenCalled();
      // Should remain with initialTestState columns
      expect(useBoardStore.getState().columnOrder).toEqual(['col-1']);
    });
  });
});
