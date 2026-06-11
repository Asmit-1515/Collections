import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

export async function POST() {
    try {
        const cookieStore = await cookies();
        const sessionId = cookieStore.get('session_token')?.value;

        if (sessionId) {
            // Remove session from database
            await pool.query(`DELETE FROM auth_sessions WHERE id = $1`, [sessionId]);
            
            // Clear the cookie
            cookieStore.delete('session_token');
        }

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error('Logout error:', err);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
