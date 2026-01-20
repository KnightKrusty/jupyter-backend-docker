import React, { useState } from 'react'
import { Cell } from '../types'
import { useMutation } from '@tanstack/react-query'
import { updateCellOnServer, createKernel, buildKernelWebsocketUrl, makeExecuteMessage } from '../api/jupyter'
import { useWebsocketRunnerRef } from '../hooks/useWebsocketRunner'
import { useNotebookStore } from '../store/useNotebookStore'

type Props = {
  notebookId: string
  cell: Cell
  index: number
}

export default function CellItem({ notebookId, cell, index }: Props) {
  const [local, setLocal] = useState(cell.code)
  const update = useNotebookStore(s => s.updateCellCode)
  const deleteCell = useNotebookStore(s => s.deleteCell)
  const updateCellOutput = useNotebookStore(s => s.updateCellOutput)
  const setCellStatus = useNotebookStore(s => s.setCellStatus)

  const mutation = useMutation(async () => {
    // For the prototype, call updateCellOnServer with placeholders
    await updateCellOnServer('admin', `notebook-${notebookId}-cell-${cell.id}.py`, local)
  })

  const [kernelId, setKernelId] = useState<string | null>(null)
  const [kernelUrl, setKernelUrl] = useState<string | undefined>(undefined)
  const [sessionId] = useState(() => `sess-${Math.random().toString(36).slice(2)}`)

  const { send, wsRef } = useWebsocketRunnerRef(kernelUrl, {
    onOpen: () => {
      setCellStatus(notebookId, cell.id, 'running')
      updateCellOutput(notebookId, cell.id, '\n--- connected to kernel ---\n')
    },
    onMessage: (m: any) => {
      // Jupyter kernel messages follow a header/msg_type/content structure
      const msgType = m.header?.msg_type || m.msg_type
      if (!msgType) return
      if (msgType === 'stream') {
        const txt = m.content?.text || ''
        updateCellOutput(notebookId, cell.id, txt)
      } else if (msgType === 'execute_result') {
        const data = m.content?.data
        const txt = (data && (data['text/plain'] || JSON.stringify(data))) || ''
        updateCellOutput(notebookId, cell.id, txt + '\n')
      } else if (msgType === 'error') {
        const tb = (m.content?.traceback || []).join('\n')
        updateCellOutput(notebookId, cell.id, tb + '\n')
        setCellStatus(notebookId, cell.id, 'error')
      } else if (msgType === 'status') {
        const state = m.content?.execution_state
        if (state === 'idle') setCellStatus(notebookId, cell.id, 'done')
        else setCellStatus(notebookId, cell.id, 'running')
      }
    },
    onClose: () => {
      updateCellOutput(notebookId, cell.id, '\n--- websocket closed ---\n')
      setCellStatus(notebookId, cell.id, 'idle')
    }
  })

  const run = async () => {
    update(notebookId, cell.id, local)
    try {
      await mutation.mutateAsync()
    } catch (e: any) {
      // non-fatal: server-side notebook/content update may not be available in all envs
      console.warn('updateCellOnServer failed:', e)
      updateCellOutput(notebookId, cell.id, '\n(warning) failed to persist cell to server: ' + (e.message || String(e)) + '\n')
    }

    try {
      setCellStatus(notebookId, cell.id, 'running')

      // Ensure kernel exists
      let kId = kernelId
      if (!kId) {
        const k = await createKernel('admin')
        kId = k.id || k.kernel_id || k.name
        if (!kId) throw new Error('Kernel creation returned no id')
        setKernelId(kId)
        const url = buildKernelWebsocketUrl('admin', kId)
        setKernelUrl(url)
        // wait a short moment for ws to open
        await new Promise(r => setTimeout(r, 400))
      }

      // Build execute message and send via websocket
      const execMsg = makeExecuteMessage(local, sessionId)
      // Sign message if server provided hmac key
      try {
        const signed = await (await import('../api/jupyter')).signMessageIfNeeded(execMsg)
        if (signed.signature) {
          // include signature in the envelope
          send({ ...execMsg, signature: signed.signature })
        } else {
          send(execMsg)
        }
      } catch (e) {
        // fallback
        send(execMsg)
      }
    } catch (err: any) {
      updateCellOutput(notebookId, cell.id, '\nError starting kernel or sending execute: ' + (err.message || String(err)) + '\n')
      setCellStatus(notebookId, cell.id, 'error')
    }
  }

  return (
    <div className="p-3 bg-white rounded shadow mb-3">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="text-xs text-gray-500">Cell #{index + 1}</div>
          <div className={`text-xs px-2 py-0.5 rounded ${cell.status === 'running' ? 'bg-yellow-100 text-yellow-800' : cell.status === 'done' ? 'bg-green-100 text-green-800' : cell.status === 'error' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-700'}`}>{cell.status || 'idle'}</div>
        </div>
        <div className="flex items-center gap-2">
            <div className="cursor-grab p-1 text-gray-400 hover:text-gray-700">≡</div>
          <button className="text-sm text-red-500" onClick={() => deleteCell(notebookId, cell.id)}>Delete</button>
          <button className="text-sm bg-blue-600 text-white px-2 py-1 rounded" onClick={run}>Run</button>
        </div>
      </div>
      <textarea className="w-full mt-2 p-2 border rounded h-24 font-mono text-sm" value={local} onChange={e => setLocal(e.target.value)} />
      <div className="mt-2 text-sm text-gray-600">Output:</div>
      <pre className="mt-1 p-2 bg-gray-50 rounded text-sm whitespace-pre-wrap">{cell.output || ''}</pre>
    </div>
  )
}
