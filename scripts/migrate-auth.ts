import pool from '../lib/db'
import bcrypt from 'bcryptjs'

async function run() {
    try {
        console.log("Applying schema changes...");
        
        const res = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='users' and column_name='login_id'
        `);
        
        if (res.rows.length === 0) {
            await pool.query(`ALTER TABLE users ADD COLUMN login_id VARCHAR(50) UNIQUE`);
            await pool.query(`ALTER TABLE users ADD COLUMN password_hash TEXT`);
        }

        await pool.query(`
            CREATE TABLE IF NOT EXISTS auth_sessions (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                user_id VARCHAR(20) REFERENCES users(id) ON DELETE CASCADE,
                expires_at TIMESTAMPTZ NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW()
            )
        `);
        
        console.log("Seeding admin user...");
        const hash = await bcrypt.hash('admin123', 10);
        await pool.query(`
            INSERT INTO users (id, login_id, password_hash, name, email, role, status)
            VALUES ('USR_ADMIN', 'admin', $1, 'Super Admin', 'admin@sbfc.com', 'super_admin', 'active')
            ON CONFLICT (id) DO UPDATE SET 
                login_id = EXCLUDED.login_id,
                password_hash = EXCLUDED.password_hash;
        `, [hash]);

        console.log("Migration completed successfully.");
    } catch(err) {
        console.error("Migration failed:", err);
    } finally {
        pool.end();
    }
}
run();
