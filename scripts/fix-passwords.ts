import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

const pool = new Pool({
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'Asmit',
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432', 10),
  database: process.env.PGDATABASE || 'postgres',
});

async function main() {
  const client = await pool.connect();
  try {
    console.log('Adding password_plain column if not exists...');
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS password_plain VARCHAR(255);`);
    
    // Find users with null login_id
    console.log('Fetching users with null login_id or null password_hash...');
    const result = await client.query(`SELECT id FROM users WHERE login_id IS NULL OR password_hash IS NULL`);
    const users = result.rows;
    
    console.log(`Found ${users.length} users to update.`);
    
    const defaultPassword = 'sbfc123';
    const hash = await bcrypt.hash(defaultPassword, 10);
    
    for (const user of users) {
      // Use their ID as login_id if it's null
      await client.query(`
        UPDATE users 
        SET login_id = id, 
            password_hash = $1, 
            password_plain = $2
        WHERE id = $3
      `, [hash, defaultPassword, user.id]);
      console.log(`Updated user ${user.id}`);
    }
    
    // For users that already have a login_id but no password_plain
    const otherResult = await client.query(`SELECT id FROM users WHERE password_plain IS NULL`);
    for (const user of otherResult.rows) {
      await client.query(`
        UPDATE users 
        SET password_plain = 'sbfc123'
        WHERE id = $1
      `, [user.id]);
      console.log(`Set plain password for user ${user.id}`);
    }

    console.log('Migration complete!');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
