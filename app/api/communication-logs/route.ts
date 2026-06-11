import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

// GET /api/communication-logs
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page    = parseInt(searchParams.get('page')    || '1')
    const limit   = parseInt(searchParams.get('limit')   || '50')
    const channel = searchParams.get('channel')
    const status  = searchParams.get('status')
    const search  = searchParams.get('search')
    const caseId  = searchParams.get('case_id')
    const offset  = (page - 1) * limit

    const conditions: string[] = []
    const params: any[] = []
    let idx = 1

    if (channel && channel !== 'All') { conditions.push(`l.channel = $${idx++}`); params.push(channel.toLowerCase().replace(' ', '_')) }
    if (status  && status  !== 'All') { conditions.push(`l.status  = $${idx++}`); params.push(status.toLowerCase()) }
    if (caseId)                        { conditions.push(`l.case_id = $${idx++}`); params.push(caseId) }
    if (search) {
      conditions.push(`(l.recipient ILIKE $${idx} OR l.id ILIKE $${idx})`)
      params.push(`%${search}%`); idx++
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

    const rows = await query(`
      SELECT l.*, c.customer_name, c.pr_number
      FROM communication_logs l
      LEFT JOIN collection_cases c ON l.case_id = c.id
      ${where}
      ORDER BY l.sent_at DESC
      LIMIT $${idx++} OFFSET $${idx++}
    `, [...params, limit, offset])

    const countResult = await queryOne<{ count: string }>(`
      SELECT COUNT(*) FROM communication_logs l ${where}
    `, params)

    return NextResponse.json({
      data:  rows,
      total: parseInt(countResult?.count || '0'),
      page,
      limit,
    })
  } catch (err) {
    console.error('CommLogs GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/communication-logs — log a new sent message
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, case_id, channel, recipient, message_type, message_body, provider } = body

    const row = await queryOne(`
      INSERT INTO communication_logs
        (id, case_id, channel, recipient, message_type, message_body, provider, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'sent')
      RETURNING *
    `, [id, case_id, channel, recipient, message_type, message_body, provider])

    return NextResponse.json(row, { status: 201 })
  } catch (err) {
    console.error('CommLogs POST error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
