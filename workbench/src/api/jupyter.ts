import axios from 'axios'

const HUB_URL = process.env.VITE_JUPYTER_HUB_URL || 'http://localhost:8000'
const TOKEN = process.env.VITE_JUPYTER_TOKEN || ''

const api = axios.create({
  baseURL: HUB_URL,
  headers: TOKEN ? { Authorization: `token ${TOKEN}` } : undefined,
})

export async function createNotebook(title: string) {
  // Prototype: create a notebook by creating a user notebook directory or a file
  // For the assignment, we assume the Jupyter server is configured and accessible
  return { ok: true }
}

export async function updateCellOnServer(user: string, path: string, code: string) {
  // Simplified: update content via Jupyter Contents API
  const url = `/user/${user}/api/contents/${path}`
  const body = { type: 'file', format: 'text', content: code }
  const res = await api.put(url, body)
  return res.data
}

export function buildKernelWebsocketUrl(user: string, kernelId: string, token?: string) {
  const t = token || TOKEN
  const base = HUB_URL.replace(/^http/, 'ws')
  return `${base}/user/${user}/api/kernels/${kernelId}/channels?token=${t}`
}

export async function createKernel(user: string, kernelName = 'python3') {
  const url = `/user/${user}/api/kernels`
  const res = await api.post(url, { name: kernelName })
  return res.data
}

export async function listKernels(user: string) {
  const url = `/user/${user}/api/kernels`
  const res = await api.get(url)
  return res.data
}

export function makeExecuteMessage(code: string, sessionId: string) {
  const msgId = `msg-${Math.random().toString(36).slice(2)}`
  return {
    header: {
      msg_id: msgId,
      username: 'frontend',
      session: sessionId,
      msg_type: 'execute_request',
      version: '5.2'
    },
    parent_header: {},
    metadata: {},
    content: {
      code,
      silent: false,
      store_history: true,
      user_expressions: {},
      allow_stdin: false
    }
  }
}
