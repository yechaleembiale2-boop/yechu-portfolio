/**
 * PostgreSQL Database Connection Pool
 * Architected for high performance, reliability, and graceful error handling.
 */
const { Pool } = require('pg');
require('dotenv').config();

// Determine configuration: single connection string or discrete variables
const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      database: process.env.DB_NAME || 'yechu_portfolio_db',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      max: 20, // maximum number of clients in the pool
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    };

const pool = new Pool(poolConfig);

// Pool event listeners
pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle PostgreSQL client:', err.message);
});

/**
 * Executes a SQL query with parameters using a pool client
 * @param {string} text - SQL query string
 * @param {Array} params - Query parameters
 * @returns {Promise<QueryResult>}
 */
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    if (process.env.NODE_ENV === 'development') {
      console.log(`⚡ [SQL Query] executed in ${duration}ms: ${text.substring(0, 60)}...`);
    }
    return res;
  } catch (error) {
    console.error('❌ SQL Query Error:', error.message);
    throw error;
  }
};

/**
 * Checks connection health to PostgreSQL
 * @returns {Promise<boolean>}
 */
const testConnection = async () => {
  try {
    const res = await pool.query('SELECT NOW() as current_time, version()');
    console.log(`✅ Connected to PostgreSQL at ${poolConfig.host || 'remote'}:${poolConfig.port || ''}/${poolConfig.database || ''}`);
    return true;
  } catch (error) {
    console.warn(`⚠️ PostgreSQL Connection Warning: ${error.message}`);
    console.warn('ℹ️ Running in resilient mode. Database will retry on incoming requests.');
    return false;
  }
};

module.exports = {
  pool,
  query,
  testConnection,
};
