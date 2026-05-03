'use client'

import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen p-8 flex flex-col items-center justify-center">
      <h1 className="text-4xl font-bold mb-2">Figueroa</h1>
      <p className="text-gray-400 mb-12">AI Reading Companion — Live thinking partner for deep learning</p>

      <div className="flex gap-4">
        <Link
          href="/reading?new=1"
          className="px-6 py-3 bg-blue-600 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          Start New Reading Session
        </Link>
        <Link
          href="/reading?resume=1"
          className="px-6 py-3 border border-gray-600 rounded-lg hover:bg-gray-800 transition"
        >
          Resume Last Session
        </Link>
      </div>

      <p className="mt-8 text-sm text-gray-500 max-w-md text-center">
        Powered by Hermes Agent running locally. No data leaves your computer.
      </p>
    </main>
  )
}
