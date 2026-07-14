import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db } from './db.js';
import { todayStr, daysAgoStr } from './util.js';

const PASSWORD = 'kbao1234';
const hash = bcrypt.hashSync(PASSWORD, 10);

const upsertUser = db.prepare(`
  INSERT INTO users (employee_code, password_hash, name, role, team)
  VALUES (@code, @hash, @name, @role, @team)
  ON CONFLICT(employee_code) DO UPDATE SET name=excluded.name, role=excluded.role, team=excluded.team
`);

const users = [
  { code: 'CJ-40271', name: 'กิตติพงษ์ วัฒนา', role: 'field', team: 'ทีมนครราชสีมา' },
  { code: 'CJ-40188', name: 'ประเสริฐ ก.', role: 'field', team: 'ทีมนครราชสีมา' },
  { code: 'CJ-40209', name: 'สุนิสา ท.', role: 'field', team: 'ทีมโคราช 2' },
  { code: 'CJ-40233', name: 'อภิชาติ ม.', role: 'field', team: 'ทีมโคราช 2' },
  { code: 'CJ-40261', name: 'วราภรณ์ ส.', role: 'field', team: 'ทีมปากช่อง' },
  { code: 'EXEC-001', name: 'ผู้บริหาร ฝ่ายติดตามหนี้', role: 'exec', team: 'สำนักงานใหญ่' },
];

for (const u of users) upsertUser.run({ code: u.code, hash, name: u.name, role: u.role, team: u.team });
console.log(`Seeded ${users.length} users. Password for all demo accounts: ${PASSWORD}`);

const existingVisits = db.prepare('SELECT COUNT(*) n FROM visits').get().n;
if (existingVisits > 0) {
  console.log('Demo trips/visits already present, skipping (seed is idempotent).');
  process.exit(0);
}

const getUserId = (code) => db.prepare('SELECT id FROM users WHERE employee_code = ?').get(code).id;

// Base coordinates around Nakhon Ratchasima province.
const BASE_LAT = 14.9799, BASE_LNG = 102.0977;
const jitter = (n) => n + (Math.random() - 0.5) * 0.08;

const insertTrip = db.prepare(`
  INSERT INTO trips (user_id, trip_date, status, start_time, start_mileage, start_lat, start_lng, start_accuracy, end_time, end_mileage, end_lat, end_lng, end_accuracy)
  VALUES (@userId, @date, @status, @startTime, @startMileage, @startLat, @startLng, 6, @endTime, @endMileage, @endLat, @endLng, 6)
`);
const insertVisit = db.prepare(`
  INSERT INTO visits (user_id, trip_id, visit_date, contract, cust_type, met, pay_result, amount, note, mileage, lat, lng, accuracy, visit_time)
  VALUES (@userId, @tripId, @date, @contract, @custType, @met, @payResult, @amount, @note, @mileage, @lat, @lng, 6, @time)
`);

const custTypes = ['ผู้กู้', 'ผู้ค้ำประกัน', 'ผู้อ้างอิง'];
const metTypes = ['ผู้กู้', 'ผู้ค้ำประกัน', 'ผู้อ้างอิง', 'ไม่เจอใคร'];

function seedAgentDay(code, date, baseMileage, visitCount) {
  const userId = getUserId(code);
  const startMileage = baseMileage;
  const endMileage = baseMileage + 40 + Math.round(Math.random() * 60);
  const info = insertTrip.run({
    userId, date, status: 'done',
    startTime: '08:1' + Math.floor(Math.random() * 9), startMileage,
    startLat: jitter(BASE_LAT), startLng: jitter(BASE_LNG),
    endTime: '17:0' + Math.floor(Math.random() * 9), endMileage,
    endLat: jitter(BASE_LAT), endLng: jitter(BASE_LNG),
  });
  let mileage = startMileage + 5;
  for (let i = 0; i < visitCount; i++) {
    const paid = Math.random() > 0.55;
    const met = paid ? metTypes[Math.floor(Math.random() * 3)] : metTypes[Math.floor(Math.random() * 4)];
    insertVisit.run({
      userId, tripId: info.lastInsertRowid, date,
      contract: `CJ-${6700 + Math.floor(Math.random() * 200)}-${String(Math.floor(Math.random() * 999)).padStart(4, '0')}`,
      custType: custTypes[Math.floor(Math.random() * 3)],
      met, payResult: paid ? 'ชำระ' : 'ไม่ชำระ',
      amount: paid ? (Math.round((1000 + Math.random() * 6000) / 100) * 100) : null,
      note: null, mileage: mileage += Math.round(Math.random() * 8) + 5,
      lat: jitter(BASE_LAT), lng: jitter(BASE_LNG),
      time: `${9 + i}:${String(Math.floor(Math.random() * 59)).padStart(2, '0')}`,
    });
  }
}

const today = todayStr();
const yesterday = daysAgoStr(1);

seedAgentDay('CJ-40188', today, 71180, 11);
seedAgentDay('CJ-40209', today, 52860, 8);
seedAgentDay('CJ-40233', today, 33352, 6);
seedAgentDay('CJ-40261', today, 20410, 5);
for (const code of ['CJ-40188', 'CJ-40209', 'CJ-40233', 'CJ-40261', 'CJ-40271']) {
  seedAgentDay(code, yesterday, 40000 + Math.floor(Math.random() * 30000), 4 + Math.floor(Math.random() * 6));
}

// Main demo login (CJ-40271) starts today with no trip yet and two pre-existing visits,
// so the demo login shows the "start your day" CTA plus a couple of already-logged entries.
const mainUserId = getUserId('CJ-40271');
insertVisit.run({
  userId: mainUserId, tripId: null, date: today, contract: 'CJ-6820-0011',
  custType: 'ผู้กู้', met: 'ผู้กู้', payResult: 'ชำระ', amount: 3000, note: null,
  mileage: 84131, lat: jitter(BASE_LAT), lng: jitter(BASE_LNG), time: '09:52',
});
insertVisit.run({
  userId: mainUserId, tripId: null, date: today, contract: 'CJ-6803-0077',
  custType: 'ผู้ค้ำประกัน', met: 'ผู้ค้ำประกัน', payResult: 'ไม่ชำระ', amount: null, note: null,
  mileage: 84148, lat: jitter(BASE_LAT), lng: jitter(BASE_LNG), time: '11:14',
});

console.log('Seeded demo trips and visits.');
