import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

// GET /api/cases/[id]
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const row = await queryOne(`
      SELECT c.*,
             u.name  AS assigned_to_name
      FROM collection_cases c
      LEFT JOIN users    u ON c.assigned_to = u.id
      WHERE c.id = $1
    `, [params.id])

    if (!row) return NextResponse.json({ error: 'Case not found' }, { status: 404 })

    // Fetch comms history
    const logs = await query(`
      SELECT * FROM communication_logs
      WHERE case_id = $1
      ORDER BY sent_at DESC
    `, [params.id])

    return NextResponse.json({ ...row, communicationHistory: logs })
  } catch (err) {
    console.error('Case GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/cases/[id]
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const allowed = ['status', 'assigned_to', 'strategy_id', 'risk_category', 'dpd', 'bucket']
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

    values.push(params.id)
    const row = await queryOne(`
      UPDATE collection_cases
      SET ${setClauses.join(', ')}
      WHERE id = $${idx}
      RETURNING *
    `, values)

    if (!row) return NextResponse.json({ error: 'Case not found' }, { status: 404 })
    return NextResponse.json(row)
  } catch (err) {
    console.error('Case PATCH error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
