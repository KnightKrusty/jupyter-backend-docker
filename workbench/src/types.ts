export type Cell = {
  id: string
  code: string
  output?: string
  status?: 'idle' | 'running' | 'error' | 'done'
}

export type Notebook = {
  id: string
  title: string
  cells: Cell[]
}
