# Interactive Model Analysis Workbench — DESIGN

Overview
--------
This document explains architectural choices for the AryaXAI Workbench prototype.

State (Zustand)
-----------------
- store root: `useNotebookStore`
- shape: `{ notebooks: Record<string, Notebook>, selectedNotebookId?: string }`
- Notebook contains `id`, `title`, and `cells: Cell[]`.
- Actions: `addNotebook`, `selectNotebook`, `addCell`, `updateCellCode`, `deleteCell`, `moveCell`.
- Rationale: using a single normalized object map keyed by notebook id reduces array scans and enables efficient updates. Zustand is lightweight and avoids prop drilling; middleware (devtools) is enabled for debugging.

WebSocket & Execution Strategy
------------------------------
- A small `useWebsocketRunner(url, opts)` hook manages a single WebSocket connection per kernel/session.
- When executing a cell the UI: 1) updates cell content via REST (Jupyter Contents API), 2) opens/connects to kernel channels websocket and sends an `execute` message (prototype-level message), 3) subscribes to kernel messages and appends real-time stdout/stderr to the cell's `output` field.
- Subscriptions: components request connections and provide callbacks. The hook keeps the raw WebSocket reference and exposes a `send` function.
- Rationale: isolating the websocket lifecycle in a hook keeps components focused on UI rendering; it also centralizes reconnection and message parsing logic for production polish.

Component Breakdown
-------------------
- `App` — top-level layout and providers (`QueryClientProvider`).
- `NotebookList` — left panel for creating/selecting notebooks.
- `NotebookView` — main editor area for the selected notebook, contains virtualized list of cells.
- `CellItem` — single cell UI (editor, run button, output). Responsible for local code edits and initiating execution.

Performance Considerations
--------------------------
- Virtualization: `react-window` renders only visible cells and drastically reduces DOM nodes when notebooks contain many cells.
- Store design: notebooks stored in a map reduces O(n) lookups and enables constant-time updates for single notebooks.
- Lazy WebSocket connections: connections should be created only when executing cells or when the user explicitly activates a kernel view.

Why these choices
------------------
- Zustand for local, high-performance shared state with minimal boilerplate.
- TanStack Query for server interactions provides retries, caching, and mutation helpers.
- dnd-kit (planned) for drag-and-drop gives flexible sorting and accessibility; the current scaffold leaves hooks to integrate sortable behavior easily.

Next steps for production
-------------------------
- Implement proper Jupyter kernel protocol (zmq/json messages) and handle multipart messages.
- Add robust auth token handling and refresh support.
- Persist notebooks to a backend and implement collaboration hooks.
- Add drag-and-drop reordering using `@dnd-kit/sortable` and wire into `moveCell`.
