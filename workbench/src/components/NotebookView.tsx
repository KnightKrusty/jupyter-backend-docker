import React, { useRef } from 'react'
import { useNotebookStore } from '../store/useNotebookStore'
import CellItem from './CellItem'
import { FixedSizeList as List, ListChildComponentProps } from 'react-window'
// Using native HTML5 drag-and-drop for reorder to avoid external dnd-kit dependency issues


export default function NotebookView() {
  const selected = useNotebookStore(s => s.selectedNotebookId)
  const notebooks = useNotebookStore(s => s.notebooks)
  const addCell = useNotebookStore(s => s.addCell)
  const moveCell = useNotebookStore(s => s.moveCell)

  const nb = selected ? notebooks[selected] : undefined

  const items = nb ? nb.cells : []
  const listRef = useRef<List>(null)

  const Row = ({ index, style }: ListChildComponentProps) => {
    const cell = items[index]
    const onDragStart = (e: React.DragEvent) => {
      e.dataTransfer.setData('text/plain', String(index))
      e.dataTransfer.effectAllowed = 'move'
    }
    const onDragOver = (e: React.DragEvent) => {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
    }
    const onDrop = (e: React.DragEvent) => {
      e.preventDefault()
      const from = Number(e.dataTransfer.getData('text/plain'))
      const to = index
      if (!Number.isNaN(from) && from !== to) moveCell(nb!.id, from, to)
    }

    return (
      <div style={style} draggable onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop}>
        <CellItem notebookId={nb!.id} cell={cell} index={index} />
      </div>
    )
  }

  // Using native HTML5 drag handlers on each row to reorder; no external DnD library needed.

  if (!nb) {
    return <div className="p-6">Select or create a notebook to begin.</div>
  }

  return (
    <div className="flex-1 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">{nb.title}</h2>
        <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={() => addCell(nb.id, '# New cell')}>Add Cell</button>
      </div>
      <div>
        <List
          height={600}
          width={'100%'}
          itemCount={items.length}
          itemSize={180}
          ref={listRef}
        >
          {Row}
        </List>
      </div>
    </div>
  )
}
