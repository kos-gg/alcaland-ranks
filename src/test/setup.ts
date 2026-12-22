import '@testing-library/jest-dom';

// jsdom has no layout engine, so it ships no scrollIntoView. Components that
// keep a highlighted row in view call it during normal rendering.
Element.prototype.scrollIntoView = () => {};

// Nor has it media queries: none matches, as on a desktop with a mouse.
window.matchMedia = (query) => ({ matches: false, media: query }) as MediaQueryList;
