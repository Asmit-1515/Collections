import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

// GET /api/cases  — list with filtering & pagination
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page     = parseInt(searchParams.get('page')   || '1')
    const limit    = parseInt(searchParams.get('limit')  || '20')
    const status   = searchParams.get('status')
    const bucket   = searchParams.get('bucket')
    const risk     = searchParams.get('risk')
    const search   = searchParams.get('search')
    const offset   = (page - 1) * limit

    const conditions: string[] = []
    const params: any[] = []
    let idx = 1

    if (status) { conditions.push(`c.status = $${idx++}`); params.push(status) }
    if (bucket) { conditions.push(`c.bucket = $${idx++}`); params.push(bucket) }
    if (risk)   { conditions.push(`c.risk_category = $${idx++}`); params.push(risk) }
    if (search) {
      conditions.push(`(c.customer_name ILIKE $${idx} OR c.pr_number ILIKE $${idx} OR c.mobile ILIKE $${idx})`)
      params.push(`%${search}%`); idx++
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

    const rows = await query(`
      SELECT c.*,
             u.name  AS assigned_to_name
      FROM collection_cases c
      LEFT JOIN users    u ON c.assigned_to = u.id
      ${where}
      ORDER BY c.dpd DESC, c.updated_at DESC
      LIMIT $${idx++} OFFSET $${idx++}
    `, [...params, limit, offset])

    const countResult = await queryOne<{ count: string }>(`
      SELECT COUNT(*) FROM collection_cases c ${where}
    `, params)

    return NextResponse.json({
      data:  rows,
      total: parseInt(countResult?.count || '0'),
      page,
      limit,
    })
  } catch (err) {
    console.error('Cases GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/cases — create new case
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      id, pr_number, customer_id, customer_name, mobile, alternate_mobile, email,
      dpd, bucket, emi_amount, outstanding_amount, remaining_dues, last_payment_date,
      disbursal_date, state, city, branch, product_type, loan_status, risk_category,
      bounce_reason, zone, pincode, assigned_to, status, strategy_id,
    } = body

    const row = await queryOne(`
      INSERT INTO collection_cases (
        id, pr_number, customer_id, customer_name, mobile, alternate_mobile, email,
        dpd, bucket, emi_amount, outstanding_amount, remaining_dues, last_payment_date,
        disbursal_date, state, city, branch, product_type, loan_status, risk_category,
        bounce_reason, zone, pincode, assigned_to, status, strategy_id
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26
      ) RETURNING *
    `, [
      id, pr_number, customer_id, customer_name, mobile, alternate_mobile, email,
      dpd, bucket, emi_amount, outstanding_amount, remaining_dues, last_payment_date,
      disbursal_date, state, city, branch, product_type, loan_status, risk_category,
      bounce_reason, zone, pincode, assigned_to, status || 'open', strategy_id,
    ])

    return NextResponse.json(row, { status: 201 })
  } catch (err) {
    console.error('Cases POST error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
