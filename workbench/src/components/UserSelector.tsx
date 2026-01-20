import React, { useState, useEffect } from 'react'
import { useNotebookStore } from '../store/useNotebookStore'

export default function UserSelector() {
  const [user, setUser] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('workbench.user')) || 'admin')
  const setSelectedUser = useNotebookStore(s => s.setSelectedUser)

  useEffect(() => {
    setSelectedUser(user)
  }, [])

  const save = () => {
    localStorage.setItem('workbench.user', user)
    setSelectedUser(user)
    window.location.reload()
  }

  return (
    <div className="p-3 bg-white rounded shadow mb-4">
      <h4 className="text-sm font-semibold mb-2">User</h4>
      <input className="w-full p-1 border rounded mb-2" value={user} onChange={e => setUser(e.target.value)} />
      <div className="flex justify-end">
        <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={save}>Save</button>
      </div>
    </div>
  )
}
