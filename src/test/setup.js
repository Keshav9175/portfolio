import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// React Testing Library unmounts after each test by itself (globals: true).

// jsdom leaves out a few browser features the site relies on.
window.matchMedia ??= vi.fn((query) => ({
  matches: false,
  media: query,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
}));

class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
window.IntersectionObserver ??= Observer;
window.ResizeObserver ??= Observer;
window.scrollTo = () => {};
Element.prototype.scrollIntoView ??= function scrollIntoView() {};
