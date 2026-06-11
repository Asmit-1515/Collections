import { NextRequest, NextResponse } from 'next/server'
import { queryOne } from '@/lib/db'

// PATCH /api/users/[id]
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params
    const body = await req.json()
    const allowed = ['name', 'email', 'phone', 'role', 'branch', 'zone', 'status']
    const setClauses: string[] = []
    const values: any[] = []
    let idx = 1

    for (const key of allowed) {
      if (body[key] !== undefined) {
        setClauses.push(`${key} = $${idx++}`)
        values.push(body[key])
      }
    }

    if (!setClauses.length) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 })
    }

    values.push(resolvedParams.id)
    const row = await queryOne(`
      UPDATE users SET ${setClauses.join(', ')}
      WHERE id = $${idx}
      RETURNING *
    `, values)

    if (!row) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    return NextResponse.json(row)
  } catch (err) {
    console.error('User PATCH error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/users/[id]
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params
    await queryOne(`DELETE FROM users WHERE id = $1`, [resolvedParams.id])
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('User DELETE error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
