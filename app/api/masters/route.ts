import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  try {
    const [states, products, buckets, templates, allocationRules] = await Promise.all([
      query('SELECT * FROM states  WHERE is_active = TRUE ORDER BY name'),
      query('SELECT * FROM products WHERE is_active = TRUE ORDER BY name'),
      query('SELECT * FROM buckets  WHERE is_active = TRUE ORDER BY id'),
      query('SELECT * FROM communication_templates WHERE is_active = TRUE ORDER BY channel, bucket'),
      query('SELECT * FROM allocation_rules WHERE is_active = TRUE ORDER BY priority'),
    ])

    return NextResponse.json({ states, products, buckets, templates, allocationRules })
  } catch (err) {
    console.error('Masters GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { type, name } = await req.json()
    if (!name || !type) {
      return NextResponse.json({ error: 'Name and type are required' }, { status: 400 })
    }

    let result;
    const baseCode = name.substring(0, 10).toUpperCase().replace(/\s+/g, '_') + '_' + Date.now().toString().slice(-4)

    switch (type) {
      case 'buckets':
        // Generate a random dpd bucket enum for mock
        result = await query('INSERT INTO buckets (name, label) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING *', [baseCode.toLowerCase().substring(0, 5), name])
        break;
      case 'channels':
        result = await query('INSERT INTO channel_configurations (channel_id, name) VALUES ($1, $2) RETURNING *', [baseCode.toLowerCase(), name])
        break;

      case 'states':
        result = await query('INSERT INTO states (code, name) VALUES ($1, $2) RETURNING *', [baseCode, name])
        break;
      case 'products':
        result = await query('INSERT INTO products (code, name) VALUES ($1, $2) RETURNING *', [baseCode, name])
        break;
      case 'rules':
        result = await query('INSERT INTO allocation_rules (name) VALUES ($1) RETURNING *', [name])
        break;
      default:
        return NextResponse.json({ error: 'Invalid master type' }, { status: 400 })
    }

    return NextResponse.json({ success: true, result })
  } catch (err) {
    console.error('Masters POST error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
