import React from 'react'
import { useNotebookStore } from '../store/useNotebookStore'

export default function NotebookList() {
  const notebooks = useNotebookStore(s => s.notebooks)
  const addNotebook = useNotebookStore(s => s.addNotebook)
  const selectNotebook = useNotebookStore(s => s.selectNotebook)
  const selected = useNotebookStore(s => s.selectedNotebookId)

  return (
    <div className="w-64 p-4 bg-white shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">Notebooks</h3>
        <button className="text-sm text-blue-600" onClick={() => addNotebook('New Notebook')}>New</button>
      </div>
      <ul>
        {Object.values(notebooks).map(nb => (
          <li key={nb.id}>
            <button
              className={`w-full text-left p-2 rounded ${selected === nb.id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
              onClick={() => selectNotebook(nb.id)}
            >
              {nb.title} ({nb.cells.length})
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
