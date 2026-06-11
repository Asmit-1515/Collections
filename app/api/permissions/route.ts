import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  try {
    const rows = await query(`
      SELECT role, screen_name, is_allowed 
      FROM role_permissions
    `)
    return NextResponse.json(rows)
  } catch (err) {
    console.error('Permissions GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { permissions } = body // Array of { role, screen_name, is_allowed }

    if (!Array.isArray(permissions)) {
      return NextResponse.json({ error: 'Invalid input format' }, { status: 400 })
    }

    // Since we need to update multiple rows, doing it one by one is fine for small matrices.
    // In production, an upsert query or transaction would be better.
    for (const p of permissions) {
      await query(`
        INSERT INTO role_permissions (role, screen_name, is_allowed)
        VALUES ($1, $2, $3)
        ON CONFLICT (role, screen_name) DO UPDATE 
        SET is_allowed = EXCLUDED.is_allowed
      `, [p.role, p.screen_name, p.is_allowed])
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Permissions PUT error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
