import { Pool } from 'pg';

const pool = new Pool({
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432', 10),
  database: process.env.PGDATABASE || 'collection_db',
});

const roles = [
  'super_admin',
  'operations',
  'collection_manager',
  'telecaller',
  'auditor',
  'compliance',
  'agency_user',
  'field_executive'
];

const screens = [
  'Dashboard',
  'Case Management',
  'Strategy Builder',
  'Approvals',
  'Reports',
  'Analytics',
  'User Management',
  'Masters Config',
  'Communication Config'
];

const defaultPermissions: Record<string, string[]> = {
  'Dashboard': roles,
  'Case Management': roles,
  'Strategy Builder': ['super_admin', 'collection_manager', 'operations'],
  'Approvals': ['super_admin', 'collection_manager', 'compliance'],
  'Reports': ['super_admin', 'collection_manager', 'operations', 'auditor', 'compliance'],
  'Analytics': ['super_admin', 'collection_manager', 'operations'],
  'User Management': ['super_admin'],
  'Masters Config': ['super_admin', 'operations'],
  'Communication Config': ['super_admin', 'collection_manager', 'operations']
};

async function main() {
  const client = await pool.connect();
  try {
    console.log('Creating role_permissions table if not exists...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS role_permissions (
        id          SERIAL PRIMARY KEY,
        role        user_role NOT NULL,
        screen_name VARCHAR(100) NOT NULL,
        is_allowed  BOOLEAN DEFAULT FALSE,
        created_at  TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(role, screen_name)
      );
    `);

    console.log('Seeding default permissions...');
    
    for (const role of roles) {
      for (const screen of screens) {
        const isAllowed = defaultPermissions[screen].includes(role);
        
        await client.query(`
          INSERT INTO role_permissions (role, screen_name, is_allowed)
          VALUES ($1, $2, $3)
          ON CONFLICT (role, screen_name) DO UPDATE 
          SET is_allowed = EXCLUDED.is_allowed
        `, [role, screen, isAllowed]);
      }
    }
    
    console.log('Permissions migration complete!');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
