/**
 * SQLite connection using sqlite3 package
 * Compatible with Node.js 24
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(
  __dirname,
  '..',
  process.env.DB_PATH || './database/docflix.sqlite'
);

// Create database folder if it doesn't exist
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
  } else {
    console.log('✅ Connected to SQLite database');

    // Enable foreign keys
    db.run('PRAGMA foreign_keys = ON');

    // Optional WAL mode for better performance
    db.run('PRAGMA journal_mode = WAL');
  }
});

module.exports = db;