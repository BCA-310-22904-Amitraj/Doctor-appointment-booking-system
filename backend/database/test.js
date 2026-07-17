// /**
//  * Creates all tables if they don't exist, then runs the seeder once.
//  */
// const db = require('../config/db');


// function initDatabase() {
//   db.exec(`
//     CREATE TABLE IF NOT EXISTS users (
//       id INTEGER PRIMARY KEY AUTOINCREMENT,
//       name TEXT NOT NULL,
//       email TEXT UNIQUE NOT NULL,
//       password TEXT NOT NULL,
//       phone TEXT,
//       avatar TEXT,
//       blocked INTEGER DEFAULT 0,
//       created_at TEXT DEFAULT (datetime('now')),
//       updated_at TEXT DEFAULT (datetime('now'))
//     );

//     CREATE TABLE IF NOT EXISTS admins (
//       id INTEGER PRIMARY KEY AUTOINCREMENT,
//       name TEXT NOT NULL,
//       email TEXT UNIQUE NOT NULL,
//       password TEXT NOT NULL,
//       created_at TEXT DEFAULT (datetime('now'))
//     );

//     CREATE TABLE IF NOT EXISTS specializations (
//       id INTEGER PRIMARY KEY AUTOINCREMENT,
//       name TEXT UNIQUE NOT NULL,
//       icon TEXT,
//       created_at TEXT DEFAULT (datetime('now'))
//     );

//     CREATE TABLE IF NOT EXISTS doctors (
//       id INTEGER PRIMARY KEY AUTOINCREMENT,
//       name TEXT NOT NULL,
//       email TEXT UNIQUE NOT NULL,
//       password TEXT NOT NULL,
//       phone TEXT,
//       avatar TEXT,
//       specialization TEXT,
//       education TEXT,
//       experience INTEGER DEFAULT 0,
//       about TEXT,
//       clinic_name TEXT,
//       location TEXT,
//       fees REAL DEFAULT 0,
//       rating REAL DEFAULT 0,
//       reviews_count INTEGER DEFAULT 0,
//       available_days TEXT,
//       available_slots TEXT,
//       approved INTEGER DEFAULT 1,
//       blocked INTEGER DEFAULT 0,
//       created_at TEXT DEFAULT (datetime('now')),
//       updated_at TEXT DEFAULT (datetime('now'))
//     );

//    CREATE TABLE appointments (
//     id INTEGER PRIMARY KEY AUTOINCREMENT,

//     user_id INTEGER NOT NULL,
//     doctor_id INTEGER NOT NULL,

//     date TEXT NOT NULL,
//     slot TEXT NOT NULL,

//     notes TEXT,

//     patient_name TEXT NOT NULL,
//     patient_age INTEGER,
//     patient_mobile TEXT NOT NULL,
//     patient_address TEXT,

//     payment_method TEXT,
//     payment_status TEXT DEFAULT 'pending',
    
//     reason_to_visit TEXT,

//     appointment_status TEXT DEFAULT 'pending'
//     CHECK(appointment_status IN (
//       'pending',
//       'booked',
//       'cancelled',
//       'completed'
//     )),

//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP
//   )

//     CREATE TABLE IF NOT EXISTS reviews (
//       id INTEGER PRIMARY KEY AUTOINCREMENT,
//       user_id INTEGER NOT NULL,
//       doctor_id INTEGER NOT NULL,
//       rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
//       comment TEXT,
//       created_at TEXT DEFAULT (datetime('now')),
//       FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
//       FOREIGN KEY(doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
//     );
//   `);


//   console.log('[db] initialized at', process.env.DB_PATH);
// }

// module.exports = { initDatabase };


const db = require('../config/db');

db.serialize(() => {
  console.log('✅ Connected to SQLite database');

  db.run(`
   ALTER TABLE users ADD COLUMN reset_token TEXT;
ALTER TABLE users ADD COLUMN reset_token_expiry TEXT;
    );
  `, (err) => {
    if (err) {
      console.error('❌ Error creating payments table:', err.message);
    } else {
      console.log('✅ Payments table created successfully');
    }

    db.close((closeErr) => {
      if (closeErr) {
        console.error('❌ Error closing database:', closeErr.message);
      } else {
        console.log('✅ Database connection closed');
      }
    });
  });
});