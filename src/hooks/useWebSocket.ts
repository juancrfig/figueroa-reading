import { useEffect, useRef, useState, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

function getStoredSessionId(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('figueroa-session-id')
}

function setStoredSessionId(id: string) {
  if (typeof window === 'undefined') return
  localStorage.setItem('figueroa-session-id', id)
}

export function useWebSocket(sessionId?: string, autoStart = true) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)

  const resolvedSessionId = sessionId || getStoredSessionId() || uuidv4()

  useEffect(() => {
    if (!autoStart) return

    const ws = new WebSocket(`ws://localhost:8081/${resolvedSessionId}`)
    wsRef.current = ws

    ws.onopen = () => {
      setIsConnected(true)
      setStoredSessionId(resolvedSessionId)
      ws.send(JSON.stringify({ type: 'start' }))
    }

    ws.onmessage = (event) => {
      const { type, content } = JSON.parse(event.data)
      if (type === 'token') {
        setMessages(prev => {
          const last = prev[prev.length - 1]
          if (last?.role === 'assistant') {
            return [...prev.slice(0, -1), { ...last, content: last.content + content }]
          } else {
            return [...prev, { id: crypto.randomUUID(), role: 'assistant', content }]
          }
        })
      }
    }

    ws.onclose = () => {
      setIsConnected(false)
    }

    return () => {
      ws.send(JSON.stringify({ type: 'stop' }))
      ws.close()
    }
  }, [resolvedSessionId, autoStart])

  const sendMessage = useCallback((content: string) => {
    setMessages(prev => [...prev, {
      id: crypto.randomUUID(),
      role: 'user',
      content,
    }])
    wsRef.current?.send(JSON.stringify({ type: 'message', content }))
  }, [])

  return { messages, sendMessage, isConnected, ws: wsRef.current, sessionId: resolvedSessionId }
}
