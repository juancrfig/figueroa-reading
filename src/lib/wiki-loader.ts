const API_BASE = ''

export async function getChapterSlugs(): Promise<string[]> {
  const res = await fetch(`${API_BASE}/api/wiki?action=slugs`)
  if (!res.ok) throw new Error('Failed to fetch chapter slugs')
  return res.json()
}

export async function getChapter(slug: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/wiki?action=chapter&slug=${encodeURIComponent(slug)}`)
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data.content
}
