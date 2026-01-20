import React from 'react'
import NotebookList from './components/NotebookList'
import NotebookView from './components/NotebookView'
import ConfigPanel from './components/ConfigPanel'
import KernelSelector from './components/KernelSelector'
import UserSelector from './components/UserSelector'

export default function App() {
  return (
    <div className="min-h-screen flex bg-gray-50">
      <div className="p-6 w-full">
        <div className="container flex gap-6">
          <div className="w-64">
            <ConfigPanel />
            <UserSelector />
            <KernelSelector />
            <NotebookList />
          </div>
          <div className="flex-1 bg-transparent">
            <NotebookView />
          </div>
        </div>
      </div>
    </div>
  )
}
