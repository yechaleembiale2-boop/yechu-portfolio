/**
 * Automated Database Initialization and Migration Script
 * Usage: node scripts/initDb.js (or npm run db:init)
 * Compatible with local PostgreSQL and Cloud PostgreSQL (Render, Neon, Supabase, Railway)
 */
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const adminUsername = process.env.DEFAULT_ADMIN_USER || 'admin';
const adminPassword = process.env.DEFAULT_ADMIN_PASS || 'Admin@12345';

async function initDatabase() {
  console.log('🚀 Starting PostgreSQL Portfolio Database Initialization...\n');

  let targetClient;

  // Case 1: Using Cloud connection string (Render / Neon / Supabase / Railway)
  if (process.env.DATABASE_URL) {
    console.log('📡 Using DATABASE_URL connection string with SSL...');
    targetClient = new Client({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    });
  } else {
    // Case 2: Localhost discrete configuration
    const dbHost = process.env.DB_HOST || 'localhost';
    const dbPort = parseInt(process.env.DB_PORT || '5432', 10);
    const dbName = process.env.DB_NAME || 'yechu_portfolio_db';
    const dbUser = process.env.DB_USER || 'postgres';
    const dbPassword = process.env.DB_PASSWORD || 'postgres';

    console.log(`📡 Connecting to PostgreSQL host [${dbHost}:${dbPort}] as user [${dbUser}]...`);

    // Ensure target DB exists via maintenance connection
    const rootClient = new Client({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword,
      database: 'postgres',
    });

    try {
      await rootClient.connect();
      console.log('✅ Connected to PostgreSQL maintenance database.');

      const checkDbRes = await rootClient.query(
        `SELECT 1 FROM pg_database WHERE datname = $1`,
        [dbName]
      );

      if (checkDbRes.rowCount === 0) {
        console.log(`📦 Database "${dbName}" does not exist. Creating...`);
        await rootClient.query(`CREATE DATABASE "${dbName}"`);
        console.log(`✅ Database "${dbName}" created successfully!`);
      } else {
        console.log(`ℹ️ Database "${dbName}" already exists.`);
      }
    } catch (err) {
      console.warn(`⚠️ Warning connecting to root 'postgres' db: ${err.message}`);
    } finally {
      try {
        await rootClient.end();
      } catch (_) {}
    }

    targetClient = new Client({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword,
      database: dbName,
    });
  }

  // Execute schema and seeding
  try {
    await targetClient.connect();
    console.log('✅ Connected to target database.');

    // Read and execute schema.sql
    const schemaPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found at ${schemaPath}`);
    }

    console.log(`📄 Executing database schema from ${schemaPath}...`);
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await targetClient.query(schemaSql);
    console.log('✅ Schema tables, triggers, and seed records applied successfully!');

    // Ensure Admin with exact bcrypt hash
    console.log(`\n🔐 Synchronizing default admin credentials: [${adminUsername}]...`);
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(adminPassword, salt);

    await targetClient.query(
      `INSERT INTO admins (username, password_hash, email)
       VALUES ($1, $2, $3)
       ON CONFLICT (username) 
       DO UPDATE SET password_hash = EXCLUDED.password_hash, updated_at = CURRENT_TIMESTAMP`,
      [adminUsername, passwordHash, 'yechale.embiale@gmail.com']
    );

    console.log(`✅ Admin account "${adminUsername}" is ready!`);
    console.log(`   Username: ${adminUsername}`);
    console.log(`   Password: ${adminPassword}`);

    // Verify system data
    const projCountRes = await targetClient.query('SELECT COUNT(*) as count FROM projects');
    const msgCountRes = await targetClient.query('SELECT COUNT(*) as count FROM messages');
    console.log(`\n📊 System Summary:`);
    console.log(`   - Total Projects in DB: ${projCountRes.rows[0].count}`);
    console.log(`   - Total Messages in DB: ${msgCountRes.rows[0].count}`);

    console.log('\n✨ Database initialization completed successfully!\n');
  } catch (err) {
    console.error('❌ Database Initialization Failed:', err.message);
    process.exit(1);
  } finally {
    try {
      await targetClient.end();
    } catch (_) {}
  }
}

if (require.main === module) {
  initDatabase();
}

module.exports = initDatabase;
