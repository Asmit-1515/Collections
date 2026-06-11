import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

// GET /api/ptp?case_id=xxx
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const caseId = searchParams.get('case_id')

    let rows;
    if (caseId) {
      rows = await query(`
        SELECT p.*, u.name as recorded_by_name
        FROM promises_to_pay p
        LEFT JOIN users u ON p.recorded_by = u.id
        WHERE p.case_id = $1
        ORDER BY p.promised_date DESC
      `, [caseId])
    } else {
      rows = await query(`
        SELECT p.*, u.name as recorded_by_name
        FROM promises_to_pay p
        LEFT JOIN users u ON p.recorded_by = u.id
        ORDER BY p.promised_date DESC
      `)
    }

    return NextResponse.json(rows)
  } catch (err) {
    console.error('PTP GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/ptp
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { case_id, promised_amount, promised_date, recorded_by } = body

    const newPtp = await queryOne(`
      INSERT INTO promises_to_pay (id, case_id, promised_amount, promised_date, status, recorded_by)
      VALUES ($1, $2, $3, $4, 'pending', $5)
      RETURNING *
    `, [`PTP${String(Date.now()).slice(-6)}`, case_id, promised_amount, promised_date, recorded_by])

    return NextResponse.json(newPtp, { status: 201 })
  } catch (err) {
    console.error('PTP POST error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
