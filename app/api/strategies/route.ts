import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

// GET /api/strategies
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const bucket = searchParams.get('bucket')

    const conditions: string[] = []
    const params: any[] = []
    let idx = 1

    if (status) { conditions.push(`s.status = $${idx++}`); params.push(status) }
    if (bucket) { conditions.push(`s.bucket = $${idx++}`); params.push(bucket) }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

    const rows = await query(`
      SELECT s.*,
             u1.name AS created_by_name,
             u2.name AS approved_by_name
      FROM strategies s
      LEFT JOIN users u1 ON s.created_by  = u1.id
      LEFT JOIN users u2 ON s.approved_by = u2.id
      ${where}
      ORDER BY s.created_at DESC
    `, params)

    // Attach steps to each strategy
    const stepsMap: Record<string, any[]> = {}
    const steps = await query(`SELECT * FROM strategy_steps ORDER BY strategy_id, step_order`)
    for (const step of steps) {
      if (!stepsMap[step.strategy_id]) stepsMap[step.strategy_id] = []
      stepsMap[step.strategy_id].push(step)
    }

    const result = rows.map(s => ({ ...s, steps: stepsMap[s.id] || [] }))
    return NextResponse.json(result)
  } catch (err) {
    console.error('Strategies GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/strategies
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, name, description, bucket, risk_category, created_by, steps = [] } = body

    const strategy = await queryOne(`
      INSERT INTO strategies (id, name, description, bucket, risk_category, created_by, status)
      VALUES ($1, $2, $3, $4, $5, $6, 'draft')
      RETURNING *
    `, [id, name, description, bucket, risk_category, created_by])

    // Insert steps
    for (const step of steps) {
      await queryOne(`
        INSERT INTO strategy_steps (id, strategy_id, step_order, channel, delay_days, template_id, retry_count, escalate_on_failure)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [step.id, id, step.order, step.channel, step.delay_days || 0, step.template_id, step.retry_count || 1, step.escalate_on_failure || false])
    }

    return NextResponse.json({ ...strategy, steps }, { status: 201 })
  } catch (err) {
    console.error('Strategies POST error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
