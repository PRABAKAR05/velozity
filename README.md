# Velozity — Multi-View Project Tracker

A production-ready project management app built with React 18 + TypeScript, featuring Kanban, List, and Timeline views for 500+ tasks.

## Setup

```bash
npm install
npm run dev       # Start dev server at http://localhost:5173
npm run build     # Production build
npm run preview   # Preview production build
```

## Tech Stack

- **React 18** + **TypeScript** (strict mode)
- **Vite 8** (build tool)
- **Tailwind CSS v4** (utility-first styling, no component libraries)
- **Zustand** (global state management)
- **React Router v6** (routing + URL state)

---

## Architecture Decisions

### State Management — Why Zustand over Context + useReducer?

Zustand was chosen over React Context + useReducer for three key reasons:

1. **No Provider boilerplate**: Zustand stores are module-level singletons. Components subscribe directly via `useTaskStore(selector)` — no wrapping the tree in `<StoreProvider>`.
2. **Granular subscriptions**: Each component selects only the slice it needs. Updates to `tasks` don't re-render components subscribed to `filters` only. Context re-renders all consumers whenever any part of the context value changes.
3. **Devtools out of the box**: Zustand integrates with Redux DevTools via one middleware line, giving time-travel debugging without extra setup.

---

### Virtual Scrolling — Spacer Div Technique

The `VirtualList` component renders only the rows visible in the viewport plus a configurable buffer (±5 rows). The total scroll height is maintained by two spacer `<div>` elements:

```
[top spacer: visibleStart × rowHeight]
[visible rows only: visibleStart → visibleEnd]
[bottom spacer: (total - visibleEnd) × rowHeight]
```

**Why fixed row height simplifies everything**: Because every row is exactly 56px, the visible index range is pure arithmetic — `Math.floor(scrollTop / rowHeight)` — with no DOM measurement needed. This makes the calculation O(1) and synchronous, with zero layout thrashing.

---

### Drag and Drop — Ghost Image + Placeholder via Opacity

**Ghost image**: On `dragstart`, we clone the card's DOM node, position it off-screen (`top: -9999px`), and pass it to `dataTransfer.setDragImage()`. This gives us a pixel-perfect drag preview without the browser's default washed-out ghost.

**Placeholder without layout shift**: Instead of removing the card from the DOM (which would cause columns to reflow and shift), we set `opacity: 0` on the dragged card. The card remains in the DOM flow, preserving its height as a natural placeholder. Other cards don't jump.

**Snap-back animation**: When a card is dropped outside any valid column (`dropEffect === 'none'`), we use `requestAnimationFrame` to animate the card back to its `getBoundingClientRect()` origin using `transform: translate()` with a `cubic-bezier(0.25, 0.46, 0.45, 0.94)` easing over 300ms.

**Touch support**: Pointer events (`pointerdown`, `pointermove`, `pointerup`) mirror the drag-event logic. On `pointermove`, `document.elementFromPoint(x, y)` finds the column element under the finger, calculating the insert index dynamically.

---

## Explanation: Hardest UI Problem

**The drag placeholder without layout shift** was the most challenging problem. When dragging a card, naïve approaches (removing the card from the DOM, using `position: absolute`) all cause the remaining cards to reflow — the column height shrinks and cards snap upward, creating jarring visual jumps.

**Solution**: By setting `opacity: 0` (not `display: none` or `visibility: hidden`) on the original card while dragging, the card keeps its space in the DOM flow. The column height remains stable. Other cards don't shift. The "slot" for the card is always visible. This approach also means the insert-index calculation based on card `getBoundingClientRect()` remains accurate during the drag.

**One refactor for production**: Move collision detection (finding which column and insert position the pointer is over) into a **Web Worker** using `postMessage`. On low-end mobile devices running at 30fps, the `document.elementFromPoint()` calls on `pointermove` can block the main thread during complex layouts. Offloading this to a worker with a fast spatial grid lookup would keep touch drag silky smooth even on budget Android devices.

---

## Lighthouse

*Run `npm run build && npm run preview`, then open Chrome DevTools → Lighthouse*

| Metric | Target |
|--------|--------|
| Performance | 90+ |
| Accessibility | 90+ |
| Best Practices | 90+ |
| SEO | 90+ |

---

## Project Structure

```
src/
├── components/
│   ├── kanban/        KanbanBoard, KanbanColumn, KanbanCard
│   ├── list/          ListView, VirtualList
│   ├── timeline/      TimelineView
│   ├── filters/       FilterBar
│   ├── collaboration/ CollaborationIndicators
│   └── ui/            Avatar, Badge, Dropdown
├── store/             useTaskStore (Zustand)
├── hooks/             useDragAndDrop, useVirtualScroll,
│                      useURLFilters, useCollabSimulator
├── data/              seedGenerator (500 tasks, 6 users)
├── types/             TypeScript interfaces
└── App.tsx            App shell
```
