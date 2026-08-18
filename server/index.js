import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { PrismaClient } from './generated/prisma/client.ts';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const app = express();
const port = process.env.PORT || 4000;

// --------------------------------------------------
// DATABASE CONFIGURATION
// --------------------------------------------------

const databaseUrl = new URL(process.env.DATABASE_URL);

const adapter = new PrismaMariaDb({
  host: databaseUrl.hostname,
  port: Number(databaseUrl.port || 3306),
  user: decodeURIComponent(databaseUrl.username),
  password: decodeURIComponent(databaseUrl.password),
  database: databaseUrl.pathname.replace('/', ''),
  connectionLimit: 10
});
const prisma = new PrismaClient({ adapter });

// --------------------------------------------------
// MIDDLEWARE
// --------------------------------------------------

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000'
  })
);

app.use(express.json());

// --------------------------------------------------
// DATABASE CONNECTION CHECK
// --------------------------------------------------

async function checkDatabaseConnection() {
  try {
    await prisma.$connect();
    console.log('✓ Connected to MySQL database through Prisma');
  } catch (error) {
    console.error('Error connecting to database:', error.message);
  }
}

// --------------------------------------------------
// ROOT ROUTE
// --------------------------------------------------

app.get('/', (req, res) => {
  res.json({
    message: 'CMS API Server',
    status: 'running',
    environment: process.env.NODE_ENV
  });
});

// --------------------------------------------------
// GET ALL CERTIFICATIONS
// --------------------------------------------------

app.get('/api/certifications', async (req, res) => {
  try {
    const rows = await prisma.certification.findMany();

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

// --------------------------------------------------
// START SERVER
// --------------------------------------------------

async function startServer() {
  await checkDatabaseConnection();

  app.listen(port, () => {
    console.log(`✓ Express server running on http://localhost:${port}`);
    console.log(`✓ Environment: ${process.env.NODE_ENV}`);
  });
}

startServer();

// --------------------------------------------------
// GRACEFUL SHUTDOWN
// --------------------------------------------------

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});