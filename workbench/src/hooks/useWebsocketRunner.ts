import { useEffect, useRef } from 'react'

type Options = {
  onMessage?: (m: any) => void
  onOpen?: () => void
  onClose?: () => void
}

export function useWebsocketRunner(url?: string, opts: Options = {}) {
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    if (!url) return
    const ws = new WebSocket(url)
    wsRef.current = ws
    ws.onopen = () => opts.onOpen && opts.onOpen()
    ws.onmessage = e => {
      let data: any = e.data
      try {
        data = JSON.parse(e.data)
      } catch (_) {}
      opts.onMessage && opts.onMessage(data)
    }
    ws.onclose = () => opts.onClose && opts.onClose()
    return () => {
      ws.close()
    }
  }, [url])

  const send = (payload: any) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return false
    wsRef.current.send(typeof payload === 'string' ? payload : JSON.stringify(payload))
    return true
  }

  return { send }
}

export function useWebsocketRunnerRef(url?: string, opts: Options = {}) {
  // Similar to useWebsocketRunner but returns the ws ref object for advanced control
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectRef = useRef<number>(0)
  const heartbeatRef = useRef<number | null>(null)
  const pendingQueue = useRef<any[]>([])

  useEffect(() => {
    let mounted = true
    let ws: WebSocket | null = null
    let attempts = 0

    const connect = () => {
      if (!url || !mounted) return
      ws = new WebSocket(url)
      wsRef.current = ws
      ws.onopen = () => {
        attempts = 0
        reconnectRef.current = 0
        // flush queue
        while (pendingQueue.current.length && ws && ws.readyState === WebSocket.OPEN) {
          const p = pendingQueue.current.shift()
          ws.send(typeof p === 'string' ? p : JSON.stringify(p))
        }
        // start heartbeat (kernel_info_request) every 25s
        if (heartbeatRef.current) window.clearInterval(heartbeatRef.current)
        heartbeatRef.current = window.setInterval(() => {
          try {
            const ping = JSON.stringify({ header: { msg_type: 'kernel_info_request' }, parent_header: {}, metadata: {}, content: {} })
            if (ws && ws.readyState === WebSocket.OPEN) ws.send(ping)
          } catch (e) {}
        }, 25000)
        opts.onOpen && opts.onOpen()
      }
      ws.onmessage = e => {
        let data: any = e.data
        try { data = JSON.parse(e.data) } catch (_) {}
        opts.onMessage && opts.onMessage(data)
      }
      ws.onclose = () => {
        if (heartbeatRef.current) { window.clearInterval(heartbeatRef.current); heartbeatRef.current = null }
        opts.onClose && opts.onClose()
        // reconnect with exponential backoff
        if (!mounted) return
        attempts += 1
        const delay = Math.min(30000, 500 * Math.pow(1.5, attempts))
        reconnectRef.current = window.setTimeout(() => connect(), delay)
      }
      ws.onerror = () => {
        // will trigger onclose subsequently
      }
    }

    connect()
    return () => {
      mounted = false
      if (heartbeatRef.current) { window.clearInterval(heartbeatRef.current); heartbeatRef.current = null }
      if (reconnectRef.current) { window.clearTimeout(reconnectRef.current as any); reconnectRef.current = 0 }
      if (wsRef.current) { try { wsRef.current.close() } catch (e) {} }
    }
  }, [url])

  const send = (payload: any) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return false
    wsRef.current.send(typeof payload === 'string' ? payload : JSON.stringify(payload))
    return true
  }

  return { send, wsRef }
}
