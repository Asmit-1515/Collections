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
    console.log('Seeding communication_logs...');

    // Get some case IDs to associate with (if any)
    const casesRes = await client.query('SELECT id FROM collection_cases LIMIT 50');
    const caseIds = casesRes.rows.map(r => r.id);

    const channels = ['sms', 'whatsapp', 'email', 'ai_call', 'manual_call'];
    const statuses = ['sent', 'delivered', 'read', 'failed', 'completed'];

    let logsInserted = 0;

    for (let i = 0; i < 500; i++) {
      const channel = channels[Math.floor(Math.random() * channels.length)];
      
      // Weight the statuses to make charts look realistic (mostly delivered/read)
      let status = 'sent';
      const rand = Math.random();
      if (rand > 0.8) status = 'read';
      else if (rand > 0.4) status = 'delivered';
      else if (rand > 0.2) status = 'completed';
      else if (rand > 0.1) status = 'failed';
      
      const caseId = caseIds.length > 0 ? caseIds[Math.floor(Math.random() * caseIds.length)] : null;
      const logId = `LOG${String(Date.now() + i).slice(-8)}`;

      await client.query(`
        INSERT INTO communication_logs (
          id, case_id, channel, recipient, status, sent_at
        ) VALUES ($1, $2, $3, $4, $5, NOW() - (random() * interval '30 days'))
      `, [logId, caseId, channel, '+919999999999', status]);
      
      logsInserted++;
    }

    console.log(`Successfully inserted ${logsInserted} communication logs!`);
  } catch (error) {
    console.error('Seeding failed:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
