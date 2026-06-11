import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
    try {
        const { login_id, password } = await req.json();

        if (!login_id || !password) {
            return NextResponse.json({ error: 'Login ID and password are required' }, { status: 400 });
        }

        // 1. Find user by login_id
        const userResult = await pool.query(`SELECT id, login_id, password_hash, role, status FROM users WHERE login_id = $1`, [login_id]);
        if (userResult.rows.length === 0) {
            return NextResponse.json({ error: 'Invalid login ID or password' }, { status: 401 });
        }

        const user = userResult.rows[0];

        // 2. Check password
        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatch) {
            return NextResponse.json({ error: 'Invalid login ID or password' }, { status: 401 });
        }

        if (user.status !== 'active') {
            return NextResponse.json({ error: 'User account is not active' }, { status: 403 });
        }

        // 3. Create session
        const sessionId = crypto.randomUUID();
        // Expires in 30 days
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

        await pool.query(
            `INSERT INTO auth_sessions (id, user_id, expires_at) VALUES ($1, $2, $3)`,
            [sessionId, user.id, expiresAt]
        );

        // 4. Set cookie
        const cookieStore = await cookies();
        cookieStore.set('session_token', sessionId, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            expires: expiresAt,
            path: '/',
        });

        // Also update last_login
        await pool.query(`UPDATE users SET last_login = NOW() WHERE id = $1`, [user.id]);

        return NextResponse.json({ 
            success: true, 
            user: { id: user.id, login_id: user.login_id, role: user.role } 
        });

    } catch (err) {
        console.error('Login error:', err);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
