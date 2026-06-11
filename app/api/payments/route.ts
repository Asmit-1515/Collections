import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

// GET /api/payments?case_id=xxx
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const caseId = searchParams.get('case_id')
    
    let rows;
    if (caseId) {
      rows = await query(`
        SELECT p.*, u.name as recorded_by_name
        FROM payment_transactions p
        LEFT JOIN users u ON p.recorded_by = u.id
        WHERE p.case_id = $1
        ORDER BY p.payment_date DESC
      `, [caseId])
    } else {
      rows = await query(`
        SELECT p.*, u.name as recorded_by_name
        FROM payment_transactions p
        LEFT JOIN users u ON p.recorded_by = u.id
        ORDER BY p.payment_date DESC
      `)
    }
    
    return NextResponse.json(rows)
  } catch (err) {
    console.error('Payments GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/payments
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { case_id, amount, payment_mode, remarks, recorded_by } = body
    
    const transaction_ref = `TXN${Date.now()}`
    
    const newPayment = await queryOne(`
      INSERT INTO payment_transactions (id, case_id, transaction_ref, amount, payment_mode, status, remarks, recorded_by)
      VALUES ($1, $2, $3, $4, $5, 'success', $6, $7)
      RETURNING *
    `, [`PAY${String(Date.now()).slice(-6)}`, case_id, transaction_ref, amount, payment_mode, remarks, recorded_by])
    
    return NextResponse.json(newPayment, { status: 201 })
  } catch (err) {
    console.error('Payments POST error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
