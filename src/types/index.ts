export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
}

export interface HermesSession {
  sessionId: string
  process: NodeJS.Process
  wsPort: number
}
