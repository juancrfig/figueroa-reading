'use client'

import { useState, useEffect } from 'react'
import { getChapter, getChapterSlugs } from '@/lib/wiki-loader'

interface BookViewerProps {
  chapterSlug?: string
  onSelect?: (text: string) => void
}

export function BookViewer({ chapterSlug, onSelect }: BookViewerProps) {
  const [content, setContent] = useState('')
  const [slugs, setSlugs] = useState<string[]>([])
  const [selected, setSelected] = useState('')

  useEffect(() => {
    getChapterSlugs().then(setSlugs)
  }, [])

  useEffect(() => {
    if (chapterSlug) {
      getChapter(chapterSlug).then(setContent)
    }
  }, [chapterSlug])

  const handleMouseUp = () => {
    const sel = window.getSelection()
    const text = sel?.toString().trim()
    if (text) {
      setSelected(text)
      if (onSelect) onSelect(text)
    }
  }

  const renderMarkdown = (md: string) => {
    return md.split('\n').map((line, i) => {
      if (line.match(/^#{1,6} /)) {
        const level = (line.match(/^#+/)!)[0].length
        const text = line.replace(/^#+\s*/, '')
        const Tag = `h${level}` as keyof JSX.IntrinsicElements
        return <Tag key={i} className={`font-semibold mt-8 mb-4`}>{text}</Tag>
      } else if (line.match(/^[\-\*] /)) {
        return <li key={i} className="ml-4">{line.replace(/^[\-\*]\s*/, '')}</li>
      } else if (line.trim()) {
        return <p key={i} className="mb-4 leading-relaxed">{line}</p>
      }
      return null
    })
  }

  return (
    <div className="flex gap-4 h-screen">
      <aside className="w-48 border-r p-4">
        <h2 className="font-bold mb-2">Chapters</h2>
        <ul className="space-y-1">
          {slugs.map(slug => (
            <li key={slug}>
              <button
                className={`text-sm ${chapterSlug === slug ? 'text-blue-400' : 'text-gray-400'}`}
                onClick={() => {/* navigate logic later */}}
              >
                {slug}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <main
        className="flex-1 overflow-auto p-8 select-text cursor-text"
        onMouseUp={handleMouseUp}
      >
        <div className="prose max-w-none">
          {renderMarkdown(content)}
        </div>
        {selected && (
          <div className="fixed bottom-4 right-4 bg-gray-800 p-2 rounded text-sm">
            Selected: "{selected.substring(0, 50)}..."
          </div>
        )}
      </main>
    </div>
  )
}
