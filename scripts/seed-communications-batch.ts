import { Pool } from 'pg';

const pool = new Pool({
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432', 10),
  database: process.env.PGDATABASE || 'collection_db',
});

async function main() {
  const client = await pool.connect();
  try {
    console.log('Seeding communication_logs (batch mode)...');

    // Delete existing mock data to have a clean state
    await client.query('TRUNCATE TABLE communication_logs CASCADE');

    // Generate 50,000 random communication logs using Postgres generate_series
    // Channels: 'sms', 'whatsapp', 'email', 'ai_call', 'manual_call'
    // Statuses: 'sent', 'delivered', 'read', 'failed', 'completed'
    await client.query(`
      INSERT INTO communication_logs (
        id, 
        case_id, 
        channel, 
        recipient, 
        status, 
        sent_at
      )
      SELECT 
        'LOG-' || lpad(i::text, 10, '0'),
        NULL,
        (ARRAY['sms', 'whatsapp', 'email', 'ai_call', 'manual_call'])[floor(random() * 5 + 1)]::communication_channel,
        '+91' || lpad(floor(random() * 9999999999)::text, 10, '0'),
        (ARRAY['sent', 'delivered', 'read', 'failed', 'completed'])[floor(random() * 5 + 1)]::communication_status,
        NOW() - (random() * interval '30 days')
      FROM generate_series(1, 50000) s(i);
    `);

    console.log(`Successfully inserted 20000 communication logs!`);
  } catch (error) {
    console.error('Seeding failed:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
