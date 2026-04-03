const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'refurn.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT DEFAULT '',
    full_name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    city TEXT DEFAULT '',
    is_guest INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS listings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    category TEXT NOT NULL,
    condition TEXT NOT NULL,
    dimensions TEXT DEFAULT '',
    asking_price REAL DEFAULT 0,
    location TEXT DEFAULT '',
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending','appraised','accepted','collected','listed','sold')),
    appraisal_price REAL DEFAULT NULL,
    appraisal_notes TEXT DEFAULT NULL,
    resale_price REAL DEFAULT NULL,
    images TEXT DEFAULT '[]',
    collection_window TEXT DEFAULT 'Flexible',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    listing_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT DEFAULT '',
    message TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (listing_id) REFERENCES listings(id)
  );
`);

// Migrate: add is_guest column if missing
try {
  db.exec('ALTER TABLE users ADD COLUMN is_guest INTEGER DEFAULT 0');
} catch (e) {
  // Column already exists
}

module.exports = db;
