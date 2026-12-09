import { NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { promises as fs } from 'fs'
import path from 'path'
import { isAuthorized } from '@/lib/projects'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function blobEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN)
}

function safeName(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, '-')
  return base || `project-${Date.now()}.png`
}

export async function POST(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const form = await req.formData()
    const file = form.get('file')
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const name = safeName(file.name)

    if (blobEnabled()) {
      const blob = await put(`project-images/${Date.now()}-${name}`, file, {
        access: 'public',
        addRandomSuffix: false,
      })
      return NextResponse.json({ url: blob.url })
    }

    const bytes = Buffer.from(await file.arrayBuffer())
    const dir = path.join(process.cwd(), 'public', 'images')
    await fs.mkdir(dir, { recursive: true })
    const filename = `${Date.now()}-${name}`
    await fs.writeFile(path.join(dir, filename), bytes)
    return NextResponse.json({ url: `/images/${filename}` })
  } catch (error) {
    console.error('Image upload error:', error)
    return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 })
  }
}
