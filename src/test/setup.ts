import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Polyfill HTMLDialogElement methods for JSDOM
if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
    this.dispatchEvent(new Event('show'));
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// Fallback for crypto.randomUUID in testing environments if missing
if (typeof globalThis !== 'undefined' && !globalThis.crypto) {
  (globalThis as any).crypto = {
    randomUUID: () => {
      return 'test-uuid-' + Math.random().toString(36).substring(2, 11);
    }
  };
} else if (typeof globalThis !== 'undefined' && globalThis.crypto && !globalThis.crypto.randomUUID) {
  (globalThis.crypto as any).randomUUID = () => {
    return 'test-uuid-' + Math.random().toString(36).substring(2, 11);
  };
}

// Mock window.matchMedia for JSDOM testing
if (typeof window !== 'undefined' && !window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

// Mock Framer Motion to avoid animation complexities in test environment
vi.mock('framer-motion', () => ({
  motion: {
    div: 'div',
    button: 'button',
    span: 'span',
    input: 'input',
    textarea: 'textarea',
    dialog: 'dialog',
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
}));
