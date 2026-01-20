import React, { useEffect, useState } from 'react'
import { listKernels } from '../api/jupyter'
import { useNotebookStore } from '../store/useNotebookStore'

export default function KernelSelector() {
  const [kernels, setKernels] = useState<any[]>([])
  const selected = useNotebookStore(s => s.selectedKernelId)
  const setSelected = useNotebookStore(s => s.setSelectedKernelId)

  const selectedUser = useNotebookStore(s => s.selectedUser)
  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const user = selectedUser || 'admin'
        const res = await listKernels(user)
        // Ensure we only set an array; handle error payloads or single-object responses
        const data = Array.isArray(res) ? res : (res && (res.kernels || res.items || []))
        if (!Array.isArray(data)) {
          console.warn('Unexpected kernels response:', res)
        }
        if (mounted) setKernels(Array.isArray(data) ? data : [])
      } catch (e) {
        setKernels([])
      }
    }
    load()
    return () => { mounted = false }
  }, [selectedUser])

  return (
    <div className="p-3 bg-white rounded shadow mb-4">
      <h4 className="text-sm font-semibold mb-2">Kernel</h4>
      <select className="w-full p-1 border rounded" value={selected || ''} onChange={e => setSelected(e.target.value || null)}>
        <option value="">(create new kernel on Run)</option>
        {kernels.map(k => (
          <option key={k.id} value={k.id}>{k.name || k.id}</option>
        ))}
      </select>
    </div>
  )
}
