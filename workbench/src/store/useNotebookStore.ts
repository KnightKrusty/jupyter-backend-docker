import create from 'zustand'
import { devtools } from 'zustand/middleware'
import { Notebook, Cell } from '../types'
import { v4 as uuid } from 'uuid'

type State = {
  notebooks: Record<string, Notebook>
  selectedNotebookId?: string
  addNotebook: (title?: string) => string
  selectNotebook: (id: string) => void
  addCell: (notebookId: string, code?: string) => string
  updateCellCode: (notebookId: string, cellId: string, code: string) => void
  updateCellOutput: (notebookId: string, cellId: string, outputAppend: string) => void
  setCellStatus: (notebookId: string, cellId: string, status: 'idle' | 'running' | 'error' | 'done') => void
  deleteCell: (notebookId: string, cellId: string) => void
  moveCell: (notebookId: string, fromIndex: number, toIndex: number) => void
}

export const useNotebookStore = create<State>()(
  devtools((set, get) => ({
    notebooks: {},
    selectedNotebookId: undefined,
    addNotebook: (title = 'Untitled') => {
      const id = uuid()
      const nb: Notebook = { id, title, cells: [] }
      set(state => ({ notebooks: { ...state.notebooks, [id]: nb }, selectedNotebookId: id }))
      return id
    },
    selectNotebook: id => set({ selectedNotebookId: id }),
    addCell: (notebookId, code = '') => {
      const cellId = uuid()
      set(state => {
        const nb = state.notebooks[notebookId]
        if (!nb) return state
        const next: Notebook = { ...nb, cells: [...nb.cells, { id: cellId, code, status: 'idle' }] }
        return { notebooks: { ...state.notebooks, [notebookId]: next } }
      })
      return cellId
    },
    updateCellCode: (notebookId, cellId, code) => {
      set(state => {
        const nb = state.notebooks[notebookId]
        if (!nb) return state
        const cells = nb.cells.map(c => (c.id === cellId ? { ...c, code } : c))
        return { notebooks: { ...state.notebooks, [notebookId]: { ...nb, cells } } }
      })
    },
    updateCellOutput: (notebookId, cellId, outputAppend) => {
      set(state => {
        const nb = state.notebooks[notebookId]
        if (!nb) return state
        const cells = nb.cells.map(c => (c.id === cellId ? { ...c, output: (c.output || '') + outputAppend } : c))
        return { notebooks: { ...state.notebooks, [notebookId]: { ...nb, cells } } }
      })
    },
    setCellStatus: (notebookId, cellId, status) => {
      set(state => {
        const nb = state.notebooks[notebookId]
        if (!nb) return state
        const cells = nb.cells.map(c => (c.id === cellId ? { ...c, status } : c))
        return { notebooks: { ...state.notebooks, [notebookId]: { ...nb, cells } } }
      })
    },
    deleteCell: (notebookId, cellId) => {
      set(state => {
        const nb = state.notebooks[notebookId]
        if (!nb) return state
        const cells = nb.cells.filter(c => c.id !== cellId)
        return { notebooks: { ...state.notebooks, [notebookId]: { ...nb, cells } } }
      })
    },
    moveCell: (notebookId, fromIndex, toIndex) => {
      set(state => {
        const nb = state.notebooks[notebookId]
        if (!nb) return state
        const cells = [...nb.cells]
        const [moved] = cells.splice(fromIndex, 1)
        cells.splice(toIndex, 0, moved)
        return { notebooks: { ...state.notebooks, [notebookId]: { ...nb, cells } } }
      })
    }
  }))
)
