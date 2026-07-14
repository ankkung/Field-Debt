import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireRole } from '../auth.js';
import { todayStr, timeStr } from '../util.js';

export const tripsRouter = Router();
tripsRouter.use(requireAuth, requireRole('field'));

function activeTripFor(userId, date) {
  return db.prepare(
    "SELECT * FROM trips WHERE user_id = ? AND trip_date = ? AND status = 'in_progress'"
  ).get(userId, date);
}

tripsRouter.get('/today', (req, res) => {
  const date = todayStr();
  const trip = db.prepare('SELECT * FROM trips WHERE user_id = ? AND trip_date = ? ORDER BY id DESC LIMIT 1')
    .get(req.user.id, date);
  res.json({ trip: trip || null });
});

tripsRouter.post('/start', (req, res) => {
  const { mileage, lat, lng, accuracy, photo } = req.body || {};
  if (!Number.isFinite(mileage)) return res.status(400).json({ error: 'invalid_mileage' });

  const date = todayStr();
  if (activeTripFor(req.user.id, date)) return res.status(409).json({ error: 'trip_already_started' });

  const now = new Date();
  const info = db.prepare(`
    INSERT INTO trips (user_id, trip_date, status, start_time, start_mileage, start_lat, start_lng, start_accuracy, start_photo)
    VALUES (?, ?, 'in_progress', ?, ?, ?, ?, ?, ?)
  `).run(req.user.id, date, timeStr(now), Math.round(mileage), lat ?? null, lng ?? null, accuracy ?? null, photo ?? null);

  const trip = db.prepare('SELECT * FROM trips WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ trip });
});

tripsRouter.post('/:id/end', (req, res) => {
  const { mileage, lat, lng, accuracy, photo } = req.body || {};
  if (!Number.isFinite(mileage)) return res.status(400).json({ error: 'invalid_mileage' });

  const trip = db.prepare('SELECT * FROM trips WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!trip) return res.status(404).json({ error: 'not_found' });
  if (trip.status === 'done') return res.status(409).json({ error: 'trip_already_ended' });

  const now = new Date();
  db.prepare(`
    UPDATE trips SET status='done', end_time=?, end_mileage=?, end_lat=?, end_lng=?, end_accuracy=?, end_photo=?
    WHERE id = ?
  `).run(timeStr(now), Math.round(mileage), lat ?? null, lng ?? null, accuracy ?? null, photo ?? null, trip.id);

  const updated = db.prepare('SELECT * FROM trips WHERE id = ?').get(trip.id);
  res.json({ trip: updated });
});
