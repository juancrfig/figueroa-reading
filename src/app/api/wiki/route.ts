import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const WIKI_DIR = process.env.WIKI_DIR || path.join(process.env.HOME || '', 'wiki')

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const slug = searchParams.get('slug')

  if (action === 'slugs') {
    const dir = path.join(WIKI_DIR, 'book')
    if (!fs.existsSync(dir)) {
      return NextResponse.json([])
    }
    const slugs = fs.readdirSync(dir)
      .filter(f => f.endsWith('.md'))
      .map(f => f.replace('.md', ''))
    return NextResponse.json(slugs)
  }

  if (action === 'chapter' && slug) {
    const filePath = path.join(WIKI_DIR, 'book', `${slug}.md`)
    try {
      const content = fs.readFileSync(filePath, 'utf-8')
      return NextResponse.json({ content })
    } catch (error) {
      return NextResponse.json(
        { error: 'Chapter not found' },
        { status: 404 }
      )
    }
  }

  return NextResponse.json(
    { error: 'Invalid action' },
    { status: 400 }
  )
}
