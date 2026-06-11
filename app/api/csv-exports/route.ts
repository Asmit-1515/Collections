import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') || 'UNRESOLVED'

    // We only care about unresolved cases
    const rows = await query(`
      SELECT 
        c.id, c.pr_number, c.customer_id, c.customer_name, c.mobile, c.email,
        c.dpd, c.bucket, c.emi_amount, c.outstanding_amount, c.remaining_dues,
        c.last_payment_date, c.disbursal_date, c.state, c.city, c.branch, 
        c.product_type, c.loan_status, c.risk_category, c.status
      FROM collection_cases c
      WHERE c.status = $1
      ORDER BY c.dpd DESC
    `, [status])

    // Generate CSV
    if (!rows.length) {
      return NextResponse.json({ message: 'No unresolved cases found' }, { status: 404 })
    }

    const headers = Object.keys(rows[0])
    const csvContent = [
      headers.join(','),
      ...rows.map(row => headers.map(header => `"${(row[header] || '').toString().replace(/"/g, '""')}"`).join(','))
    ].join('\n')

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="unresolved_cases_export_${new Date().toISOString().split('T')[0]}.csv"`
      }
    })
  } catch (err) {
    console.error('CSV Export GET error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
