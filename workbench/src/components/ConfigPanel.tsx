import React, { useState, useEffect } from 'react'

export default function ConfigPanel() {
  const [hub, setHub] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('workbench.hubUrl')) || '')
  const [token, setToken] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('workbench.token')) || '')
  const [hmacKey, setHmacKey] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('workbench.hmacKey')) || '')

  useEffect(() => {
    // keep local state in sync if other tabs change
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'workbench.hubUrl') setHub(e.newValue || '')
      if (e.key === 'workbench.token') setToken(e.newValue || '')
      if (e.key === 'workbench.hmacKey') setHmacKey(e.newValue || '')
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const save = () => {
    localStorage.setItem('workbench.hubUrl', hub)
    localStorage.setItem('workbench.token', token)
    localStorage.setItem('workbench.hmacKey', hmacKey)
    window.location.reload()
  }

  return (
    <div className="p-3 bg-white rounded shadow mb-4">
      <h4 className="text-sm font-semibold mb-2">Jupyter Config</h4>
      <label className="block text-xs text-gray-600">Hub URL</label>
      <input className="w-full p-1 border rounded mb-2" value={hub} onChange={e => setHub(e.target.value)} />
      <label className="block text-xs text-gray-600">Token</label>
      <input className="w-full p-1 border rounded mb-2" value={token} onChange={e => setToken(e.target.value)} />
      <label className="block text-xs text-gray-600">HMAC Key (optional)</label>
      <input className="w-full p-1 border rounded mb-2" value={hmacKey} onChange={e => setHmacKey(e.target.value)} />
      <div className="flex justify-end">
        <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={save}>Save</button>
      </div>
    </div>
  )
}
