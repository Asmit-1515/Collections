import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

// GET /api/roles
export async function GET() {
  try {
    const rows = await query(`SELECT code, label FROM roles ORDER BY created_at ASC`)
    return NextResponse.json(rows)
  } catch (err) {
    console.error('Roles GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/roles
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { code, label } = body

    if (!code || !label) {
      return NextResponse.json({ error: 'Code and label are required' }, { status: 400 })
    }

    const cleanCode = code.toLowerCase().replace(/[^a-z0-9_]/g, '_')

    await query(`
      INSERT INTO roles (code, label)
      VALUES ($1, $2)
    `, [cleanCode, label])

    return NextResponse.json({ success: true, role: { code: cleanCode, label } }, { status: 201 })
  } catch (err: any) {
    if (err.code === '23505') {
      return NextResponse.json({ error: 'Role code already exists' }, { status: 409 })
    }
    console.error('Roles POST error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
