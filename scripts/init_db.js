// Run this script to create the database and tables from db/schema.sql
// Usage: node scripts/init_db.js

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function run() {
  try {
    const host = process.env.DB_HOST || '127.0.0.1';
    const port = process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306;
    const user = process.env.DB_USER || 'root';
    const password = process.env.DB_PASS || '';

    // Connect without specifying database so we can create it if missing
    const connection = await mysql.createConnection({ host, port, user, password, multipleStatements: true });

    const sqlPath = path.join(__dirname, '..', 'db', 'schema.sql');
    const sql = fs.readFileSync(sqlPath, { encoding: 'utf8' });

    console.log('Running schema from:', sqlPath);
    await connection.query(sql);
    console.log('Database and tables created/updated successfully');

    await connection.end();
  } catch (err) {
    console.error('Error running schema:', err.message || err);
    process.exit(1);
  }
}

run();
