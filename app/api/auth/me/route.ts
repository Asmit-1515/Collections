import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

export async function GET() {
    try {
        const cookieStore = await cookies();
        const sessionId = cookieStore.get('session_token')?.value;

        if (!sessionId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const result = await pool.query(`
            SELECT u.id, u.login_id, u.name, u.role 
            FROM users u
            JOIN auth_sessions s ON u.id = s.user_id
            WHERE s.id = $1 AND s.expires_at > NOW()
        `, [sessionId]);

        if (result.rows.length === 0) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = result.rows[0];

        // Fetch permissions for this role
        const permissionsResult = await pool.query(`
            SELECT screen_name 
            FROM role_permissions 
            WHERE role = $1 AND is_allowed = TRUE
        `, [user.role]);

        user.permissions = permissionsResult.rows.map(row => row.screen_name);

        return NextResponse.json({ user });
    } catch (err) {
        console.error('Auth check error:', err);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
