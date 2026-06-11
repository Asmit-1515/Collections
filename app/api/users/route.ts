import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

// GET /api/users
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const role   = searchParams.get('role')
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    const conditions: string[] = []
    const params: any[] = []
    let idx = 1

    if (role)   { conditions.push(`role = $${idx++}`);   params.push(role) }
    if (status) { conditions.push(`status = $${idx++}`); params.push(status) }
    if (search) {
      conditions.push(`(name ILIKE $${idx} OR email ILIKE $${idx})`)
      params.push(`%${search}%`); idx++
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
    const rows  = await query(`SELECT * FROM users ${where} ORDER BY created_at DESC`, params)
    return NextResponse.json(rows)
  } catch (err) {
    console.error('Users GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

import bcrypt from 'bcryptjs'

// POST /api/users
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, name, email, phone, role, branch, zone } = body
    
    // Auto-generate credentials for new users
    const defaultPassword = 'sbfc123'
    const password_hash = await bcrypt.hash(defaultPassword, 10)
    const login_id = id // Or email, based on preference

    const row = await queryOne(`
      INSERT INTO users (id, login_id, password_hash, password_plain, name, email, phone, role, branch, zone)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `, [id, login_id, password_hash, defaultPassword, name, email, phone, role, branch, zone])

    return NextResponse.json(row, { status: 201 })
  } catch (err: any) {
    if (err.code === '23505') {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 409 })
    }
    console.error('Users POST error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
