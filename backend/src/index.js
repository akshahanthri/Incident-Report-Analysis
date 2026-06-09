const app = require('./app');
const { initializeDatabase } = require('./config/db');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // 1. Initialise the Database schema
    await initializeDatabase();
    
    // 2. Start the Express server
    app.listen(PORT, () => {
      console.log(`==================================================`);
      console.log(`Incident Report Analyzer API running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`==================================================`);
    });
  } catch (error) {
    console.error('Critical failure: Could not start Incident Report Analyzer API:', error.message);
    process.exit(1);
  }
}

startServer();
