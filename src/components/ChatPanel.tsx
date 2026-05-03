'use client'

import { useState } from 'react'
import { useWebSocket } from '@/hooks/useWebSocket'
import { Send } from 'lucide-react'

export function ChatPanel({ selectedText, onClose, sessionId }: { selectedText?: string, onClose?: () => void, sessionId?: string }) {
  const [input, setInput] = useState('')
  const { messages, sendMessage, isConnected } = useWebSocket(sessionId)

  const handleSend = () => {
    if (!input.trim()) return
    sendMessage(input)
    setInput('')
  }

  const handleSelectedQuery = (preset: string) => {
    const text = selectedText || ''
    sendMessage(`${preset}: "${text}"`)
  }

  return (
    <div className="flex flex-col h-full bg-gray-900 border-l">
      <div className="p-3 border-b flex justify-between items-center">
        <h3 className="font-semibold">AI Thinking Partner</h3>
        {onClose && <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${
              msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-100'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {!isConnected && (
          <div className="text-center text-gray-500 text-sm">Connecting to Hermes...</div>
        )}
      </div>

      {selectedText && (
        <div className="px-4 py-2 border-t bg-gray-800 text-sm">
          <div className="mb-2 text-gray-400">Selected:</div>
          <div className="mb-2 italic">"{selectedText.substring(0, 100)}..."</div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => handleSelectedQuery('Explain this')} className="px-2 py-1 bg-gray-700 rounded text-xs">
              Explain
            </button>
            <button onClick={() => handleSelectedQuery('How does this connect to previous ideas?')} className="px-2 py-1 bg-gray-700 rounded text-xs">
              Connect
            </button>
            <button onClick={() => handleSelectedQuery('What questions should I ask about this?')} className="px-2 py-1 bg-gray-700 rounded text-xs">
              Questions
            </button>
          </div>
        </div>
      )}

      <div className="p-3 border-t">
        <div className="flex gap-2 rounded-2xl">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Ask anything..."
            className="flex-1 bg-gray-800 border rounded-2xl px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          />
          <button onClick={handleSend} className="p-2 bg-blue-600 rounded-2xl hover:bg-blue-700">
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
