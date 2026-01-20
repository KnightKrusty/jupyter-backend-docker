# AryaXAI Interactive Model Analysis Workbench (Prototype)

This repository contains a high-fidelity prototype of the Interactive Model Analysis Workbench.

Quick start
-----------
1. Install dependencies

```bash
cd workbench
npm install
```

2. Provide Jupyter Hub URL and token (optional). Create a `.env` file in `workbench/` with:

```
VITE_JUPYTER_HUB_URL=http://localhost:8000
VITE_JUPYTER_TOKEN=your-token-here
```

3. Run dev server

```bash
npm run dev
```

Notes
-----
- The prototype includes a Zustand store and virtualized cell rendering with `react-window`.
- The Jupyter integration utilities are scaffolded; to run code you must have the Jupyter backend running as described in your assignment and a valid token.
- See `DESIGN.md` for architecture details and decisions.

Requirements
------------
- Node.js 18 or newer (Node 22 recommended). Use `nvm use` or install Node 22.

Local run notes
---------------
- If you see errors about `crypto.getRandomValues` or Vite, ensure your active `node -v` is >= 18.

