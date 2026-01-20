import React, { useMemo, useRef } from 'react'
import { useNotebookStore } from '../store/useNotebookStore'
import CellItem from './CellItem'
import { FixedSizeList as List, ListChildComponentProps } from 'react-window'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'

import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'


export default function NotebookView() {
  const selected = useNotebookStore(s => s.selectedNotebookId)
  const notebooks = useNotebookStore(s => s.notebooks)
  const addCell = useNotebookStore(s => s.addCell)
  const moveCell = useNotebookStore(s => s.moveCell)

  const nb = selected ? notebooks[selected] : undefined

  const items = nb ? nb.cells : []
  const listRef = useRef<List>(null)

  const sensors = useSensors(useSensor(PointerSensor))

  const Row = ({ index, style }: ListChildComponentProps) => {
    const cell = items[index]
    return (
      <SortableRow id={cell.id} style={style}>
        <CellItem notebookId={nb!.id} cell={cell} index={index} />
      </SortableRow>
    )
  }

  function SortableRow({ id, children, style }: { id: string; children: React.ReactNode; style: any }) {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id })
    const dndStyle = {
      transform: CSS.Transform.toString(transform),
      transition,
      ...style,
    }
    // Provide drag handle props to the child component so it can render a small handle
    if (React.isValidElement(children)) {
      const childWithProps = React.cloneElement(children as React.ReactElement, {
        dragHandleProps: { ...attributes, ...listeners }
      })
      return (
        <div ref={setNodeRef} style={dndStyle}>
          {childWithProps}
        </div>
      )
    }
    return (
      <div ref={setNodeRef} style={dndStyle}>
        {children}
      </div>
    )
  }

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = items.findIndex(i => i.id === active.id)
    const newIndex = items.findIndex(i => i.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    // call moveCell
    moveCell(nb!.id, oldIndex, newIndex)
  }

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
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
            <List
              height={600}
              width={'100%'}
              itemCount={items.length}
              itemSize={180}
              ref={listRef}
            >
              {Row}
            </List>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  )
}
