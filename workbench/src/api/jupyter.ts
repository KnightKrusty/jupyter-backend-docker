import axios from 'axios'

function getRuntimeConfig() {
  // allow runtime override via localStorage (set by UI)
  const env: any = (import.meta as any).env || {}
  let hub = (typeof window !== 'undefined' && localStorage.getItem('workbench.hubUrl')) || env.VITE_JUPYTER_HUB_URL || 'http://localhost:8000'
  // normalize: ensure hub has a protocol so axios treats it as an absolute URL
  if (hub && !/^https?:\/\//i.test(hub)) {
    hub = 'http://' + hub
  }
  // strip trailing slash for consistency
  hub = hub.replace(/\/$/, '')
  const token = (typeof window !== 'undefined' && localStorage.getItem('workbench.token')) || env.VITE_JUPYTER_TOKEN || ''
  const hmacKey = (typeof window !== 'undefined' && localStorage.getItem('workbench.hmacKey')) || env.VITE_JUPYTER_HMAC_KEY || ''
  return { hub, token, hmacKey }
}

function getApi() {
  const cfg = getRuntimeConfig()
  return axios.create({ baseURL: cfg.hub, headers: cfg.token ? { Authorization: `token ${cfg.token}` } : undefined })
}

export function getRuntimeUser() {
  const env: any = (import.meta as any).env || {}
  return (typeof window !== 'undefined' && localStorage.getItem('workbench.user')) || env.VITE_JUPYTER_USER || 'admin'
}

export async function createNotebook(title: string) {
  // Prototype: create a notebook by creating a user notebook directory or a file
  // For the assignment, we assume the Jupyter server is configured and accessible
  return { ok: true }
}

export async function updateCellOnServer(user: string, path: string, code: string) {
  // Simplified: update content via Jupyter Contents API
  const url = `/user/${user}/api/contents/${path}`
  const body = { type: 'file', format: 'text', content: code }
  const api = getApi()
  const res = await api.put(url, body)
  return res.data
}

export function buildKernelWebsocketUrl(user: string, kernelId: string, token?: string) {
  const cfg = getRuntimeConfig()
  const t = token || cfg.token
  // Build absolute URL using the URL API, then switch protocol to ws/wss
  try {
    const url = new URL(`/user/${encodeURIComponent(user)}/api/kernels/${encodeURIComponent(kernelId)}/channels`, cfg.hub)
    // swap protocol
    if (url.protocol === 'https:') url.protocol = 'wss:'
    else url.protocol = 'ws:'
    if (t) url.searchParams.set('token', t)
    return url.toString()
  } catch (e) {
    // fallback to simple string concat
    const base = cfg.hub.replace(/^http/, 'ws')
    return `${base}/user/${user}/api/kernels/${kernelId}/channels${t ? `?token=${t}` : ''}`
  }
}

export async function createKernel(user: string, kernelName = 'python3') {
  const url = `/user/${user}/api/kernels`
  const api = getApi()
  const res = await api.post(url, { name: kernelName })
  return res.data
}

export async function listKernels(user: string) {
  const url = `/user/${user}/api/kernels`
  const api = getApi()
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

export async function signMessageIfNeeded(payload: any) {
  const { hmacKey } = getRuntimeConfig()
  if (!hmacKey) return { payload }

  // Jupyter signs the message by HMAC-SHA256 over the concatenation of JSON strings for
  // header, parent_header, metadata, content (in that order) separated by '|' or just concatenated.
  // We'll follow the common approach: sign header|parent_header|metadata|content JSON strings.

  const enc = new TextEncoder()
  const header = JSON.stringify(payload.header || {})
  const parent = JSON.stringify(payload.parent_header || {})
  const metadata = JSON.stringify(payload.metadata || {})
  const content = JSON.stringify(payload.content || {})
  const toSign = header + parent + metadata + content

  // Web Crypto API for HMAC-SHA256
  const keyData = enc.encode(hmacKey)
  const cryptoKey = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(toSign))
  const sigArr = Array.from(new Uint8Array(sig))
  const hex = sigArr.map(b => b.toString(16).padStart(2, '0')).join('')
  return { payload, signature: hex }
}
