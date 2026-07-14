import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '..', 'data', 'fcp.sqlite3');

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_code TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('field','exec')),
  team TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS trips (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  trip_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress','done')),
  start_time TEXT NOT NULL,
  start_mileage INTEGER NOT NULL,
  start_lat REAL, start_lng REAL, start_accuracy REAL,
  start_photo TEXT,
  end_time TEXT,
  end_mileage INTEGER,
  end_lat REAL, end_lng REAL, end_accuracy REAL,
  end_photo TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  trip_id INTEGER REFERENCES trips(id),
  visit_date TEXT NOT NULL,
  contract TEXT NOT NULL,
  cust_type TEXT NOT NULL CHECK (cust_type IN ('ผู้กู้','ผู้ค้ำประกัน','ผู้อ้างอิง')),
  met TEXT NOT NULL CHECK (met IN ('ผู้กู้','ผู้ค้ำประกัน','ผู้อ้างอิง','ไม่เจอใคร')),
  pay_result TEXT NOT NULL CHECK (pay_result IN ('ชำระ','ไม่ชำระ')),
  amount REAL,
  note TEXT,
  mileage INTEGER,
  lat REAL, lng REAL, accuracy REAL,
  doc_photo TEXT,
  extra_photo TEXT,
  visit_time TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_trips_user_date ON trips(user_id, trip_date);
CREATE INDEX IF NOT EXISTS idx_visits_user_date ON visits(user_id, visit_date);
CREATE INDEX IF NOT EXISTS idx_visits_date ON visits(visit_date);
`);
