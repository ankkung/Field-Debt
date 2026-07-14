import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

export const meRouter = Router();
meRouter.use(requireAuth);

meRouter.get('/stats', (req, res) => {
  const monthPrefix = new Date().toISOString().slice(0, 7); // YYYY-MM

  const casesThisMonth = db.prepare(
    "SELECT COUNT(*) n FROM visits WHERE user_id = ? AND visit_date LIKE ?"
  ).get(req.user.id, `${monthPrefix}%`).n;

  const distanceThisMonth = db.prepare(
    "SELECT COALESCE(SUM(end_mileage - start_mileage),0) d FROM trips WHERE user_id = ? AND status = 'done' AND trip_date LIKE ?"
  ).get(req.user.id, `${monthPrefix}%`).d;

  const me = db.prepare('SELECT team FROM users WHERE id = ?').get(req.user.id);
  let teamRank = null;
  if (me?.team) {
    const rows = db.prepare(`
      SELECT u.id, COALESCE(SUM(CASE WHEN v.pay_result = 'ชำระ' THEN v.amount ELSE 0 END), 0) amount
      FROM users u LEFT JOIN visits v ON v.user_id = u.id AND v.visit_date LIKE ?
      WHERE u.team = ? AND u.role = 'field'
      GROUP BY u.id ORDER BY amount DESC
    `).all(`${monthPrefix}%`, me.team);
    const idx = rows.findIndex((r) => r.id === req.user.id);
    teamRank = idx >= 0 ? idx + 1 : null;
  }

  res.json({ casesThisMonth, distanceThisMonth, teamRank });
});
