const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
  database: process.env.DB_NAME || 'incident_report_analyzer',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  multipleStatements: true // Essential for running schema.sql
};

let pool;

try {
  pool = mysql.createPool(dbConfig);
} catch (error) {
  console.error('Failed to create MySQL connection pool:', error.message);
}

// Automatically initialize database with schema
async function initializeDatabase() {
  let connection;
  try {
    console.log('Connecting to MySQL to verify database structure...');
    // First, connect without specifying DB name to ensure database exists
    const adminConfig = { ...dbConfig };
    delete adminConfig.database;
    
    const tempConnection = await mysql.createConnection(adminConfig);
    await tempConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
    await tempConnection.end();
    
    // Now connect to the actual pool and run the schema script
    connection = await pool.getConnection();
    const schemaPath = path.join(__dirname, '../../schema.sql');
    
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      console.log('Running database schema.sql initialization...');
      await connection.query(schemaSql);
      console.log('Database initialization completed successfully.');
    } else {
      console.warn('Warning: schema.sql file not found at', schemaPath);
    }
  } catch (err) {
    console.error('Database connection / initialization failed:');
    console.error('--------------------------------------------------');
    console.error('Message:', err.message);
    console.error('Please verify that:');
    console.error('1. Your MySQL server is installed and running.');
    console.error('2. Your credentials in backend/.env are correct.');
    console.error('--------------------------------------------------');
  } finally {
    if (connection) connection.release();
  }
}

module.exports = {
  pool,
  initializeDatabase,
  query: (sql, params) => pool.query(sql, params)
};
