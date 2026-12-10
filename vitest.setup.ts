import "@testing-library/jest-dom/vitest";
import { createElement, Fragment, type ReactNode } from "react";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// without vitest globals, Testing Library cannot register its own cleanup: unmount after each test here
afterEach(() => {
  cleanup();
});

vi.mock("@lexical/react/LexicalErrorBoundary", () => ({
  LexicalErrorBoundary: ({ children }: { children: ReactNode }) => createElement(Fragment, null, children),
}));

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }),
});

globalThis.ResizeObserver = class ResizeObserver {
  observe() {
    /* Lexical / MUI may call this in tests */
  }
  unobserve() {}
  disconnect() {}
};
