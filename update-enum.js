const { Client } = require('pg');

async function updateEnum() {
  const client = new Client({
    host: process.env.PGHOST || 'localhost',
    port: process.env.PGPORT || 5432,
    database: process.env.PGDATABASE || 'postgres',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'Asmit',
  });

  try {
    await client.connect();
    await client.query("ALTER TYPE case_status ADD VALUE IF NOT EXISTS 'unresolved';");
    console.log("Successfully added 'unresolved' to case_status enum.");
  } catch (error) {
    console.error("Error updating enum:", error);
  } finally {
    await client.end();
  }
}

updateEnum();
