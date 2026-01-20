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

  return { send, wsRef }
}
