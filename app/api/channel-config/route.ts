import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

// GET /api/channel-config
export async function GET() {
  try {
    const rows = await query(`
      SELECT id, channel_id, name, provider, webhook_url, from_number,
             is_active, last_synced_at, extra_config, created_at, updated_at
      FROM channel_configurations
      ORDER BY id
    `)
    return NextResponse.json(rows)
  } catch (err) {
    console.error('ChannelConfig GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/channel-config — update a specific channel by channel_id in body
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { channel_id, provider, webhook_url, from_number, is_active, extra_config } = body

    if (!channel_id) {
      return NextResponse.json({ error: 'channel_id is required' }, { status: 400 })
    }

    const row = await queryOne(`
      UPDATE channel_configurations
      SET
        provider      = COALESCE($2, provider),
        webhook_url   = COALESCE($3, webhook_url),
        from_number   = COALESCE($4, from_number),
        is_active     = COALESCE($5, is_active),
        extra_config  = COALESCE($6, extra_config),
        last_synced_at = NOW()
      WHERE channel_id = $1
      RETURNING id, channel_id, name, provider, webhook_url, from_number, is_active, last_synced_at, extra_config
    `, [channel_id, provider, webhook_url, from_number, is_active, extra_config ? JSON.stringify(extra_config) : null])

    if (!row) {
      return NextResponse.json({ error: 'Channel not found' }, { status: 404 })
    }

    return NextResponse.json(row)
  } catch (err) {
    console.error('ChannelConfig PATCH error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
