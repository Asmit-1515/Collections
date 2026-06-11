import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

// GET /api/approvals
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') || 'pending'

    const rows = await query(`
      SELECT a.*,
             u1.name AS requested_by_name,
             u2.name AS approved_by_name
      FROM approval_requests a
      LEFT JOIN users u1 ON a.requested_by = u1.id
      LEFT JOIN users u2 ON a.approved_by  = u2.id
      WHERE a.status = $1
      ORDER BY a.requested_at DESC
    `, [status])

    return NextResponse.json(rows)
  } catch (err) {
    console.error('Approvals GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/approvals — approve or reject
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, action, approved_by, comments } = body   // action: 'approve' | 'reject'

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'action must be approve or reject' }, { status: 400 })
    }

    const row = await queryOne(`
      UPDATE approval_requests
      SET
        status      = $2,
        approved_by = $3,
        approved_at = NOW(),
        comments    = $4
      WHERE id = $1 AND status = 'pending'
      RETURNING *
    `, [id, action === 'approve' ? 'approved' : 'rejected', approved_by, comments])

    if (!row) {
      return NextResponse.json({ error: 'Approval not found or already actioned' }, { status: 404 })
    }

    // If it's a strategy approval, publish the strategy
    if (row.type === 'strategy' && action === 'approve') {
      await queryOne(`
        UPDATE strategies SET status = 'published', approved_by = $1, approved_at = NOW()
        WHERE id = $2
      `, [approved_by, row.entity_id])
    }

    return NextResponse.json(row)
  } catch (err) {
    console.error('Approvals PATCH error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
