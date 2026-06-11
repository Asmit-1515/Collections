import { Pool } from 'pg';

const pool = new Pool({
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432', 10),
  database: process.env.PGDATABASE || 'collection_db',
});

const initialRoles = [
  { code: 'super_admin', label: 'Super Admin' },
  { code: 'operations', label: 'Operations' },
  { code: 'collection_manager', label: 'Collection Manager' },
  { code: 'telecaller', label: 'Telecaller' },
  { code: 'auditor', label: 'Auditor' },
  { code: 'compliance', label: 'Compliance' },
  { code: 'agency_user', label: 'Agency User' },
  { code: 'field_executive', label: 'Field Executive' },
];

async function main() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    console.log('Creating roles table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS roles (
        code VARCHAR(50) PRIMARY KEY,
        label VARCHAR(100) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    console.log('Inserting initial roles...');
    for (const r of initialRoles) {
      await client.query(`
        INSERT INTO roles (code, label) VALUES ($1, $2)
        ON CONFLICT (code) DO NOTHING;
      `, [r.code, r.label]);
    }

    console.log('Altering users and role_permissions tables...');
    // Drop default first
    await client.query(`ALTER TABLE users ALTER COLUMN role DROP DEFAULT;`);
    
    // Change column type
    await client.query(`ALTER TABLE users ALTER COLUMN role TYPE VARCHAR(50) USING role::text;`);
    await client.query(`ALTER TABLE role_permissions ALTER COLUMN role TYPE VARCHAR(50) USING role::text;`);
    
    // Add foreign key constraint
    // We need to drop existing FKs if any, but there aren't any since it was an ENUM.
    await client.query(`
      ALTER TABLE users 
      ADD CONSTRAINT fk_users_role 
      FOREIGN KEY (role) REFERENCES roles(code) ON DELETE RESTRICT;
    `);
    
    await client.query(`
      ALTER TABLE role_permissions 
      ADD CONSTRAINT fk_role_permissions_role 
      FOREIGN KEY (role) REFERENCES roles(code) ON DELETE CASCADE;
    `);

    console.log('Dropping old ENUM...');
    await client.query(`DROP TYPE IF EXISTS user_role;`);

    await client.query('COMMIT');
    console.log('Migration to dynamic roles complete!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
