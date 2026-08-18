require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 4000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000'
}));
app.use(express.json());


//connectionPool
const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const promisePool = pool.promise();

//database connection chekc
pool.getConnection((err, connection) => {
  if (err) {
    console.error('Error connecting to database:', err.message);
    return;
  }
  console.log('✓ Connected to MySQL database');
  connection.release();
});

app.get('/', (req, res) => {
  res.json({ 
    message: 'CMS API Server', 
    status: 'running',
    environment: process.env.NODE_ENV 
  });
});

// fetch all certs from db
app.get('/api/certifications', async (req, res) => {
  try {
    const [rows] = await promisePool.query('SELECT * FROM certification');
    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error('Error fetching certifications:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch certifications',
      message: error.message
    });
  }
});

app.listen(port, () => {
  console.log(`✓ Express server running on http://localhost:${port}`);
  console.log(`✓ Environment: ${process.env.NODE_ENV}`);
});