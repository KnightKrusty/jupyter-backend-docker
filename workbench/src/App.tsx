import React from 'react'
import NotebookList from './components/NotebookList'
import NotebookView from './components/NotebookView'

export default function App() {
  return (
    <div className="min-h-screen flex">
      <div className="p-6">
        <div className="container flex gap-6">
          <NotebookList />
          <div className="flex-1 bg-transparent">
            <NotebookView />
          </div>
        </div>
      </div>
    </div>
  )
}
