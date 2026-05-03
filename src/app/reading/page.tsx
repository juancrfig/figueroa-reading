'use client'

import { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { BookViewer } from '@/components/BookViewer'
import { ChatPanel } from '@/components/ChatPanel'

function ReadingContent() {
  const [selectedText, setSelectedText] = useState('')
  const searchParams = useSearchParams()
  const isNew = searchParams.get('new')
  const isResume = searchParams.get('resume')

  // Determine sessionId: ?new forces clear; ?resume keeps stored; else auto
  let sessionId: string | undefined
  if (isNew) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('figueroa-session-id')
    }
    sessionId = undefined // will generate fresh
  } else if (isResume) {
    sessionId = undefined // useWebSocket uses localStorage automatically
  } else {
    sessionId = undefined // default auto
  }

  return (
    <div className="flex h-screen">
      <div className="flex-1">
        <BookViewer
          chapterSlug="chapter-1"
          onSelect={(text) => setSelectedText(text)}
        />
      </div>
      <div className="w-96">
        <ChatPanel selectedText={selectedText} sessionId={sessionId} />
      </div>
    </div>
  )
}

export default function ReadingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ReadingContent />
    </Suspense>
  )
}
