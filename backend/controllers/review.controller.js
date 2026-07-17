const db = require('../config/db');

exports.create = (req, res) => {
  const { doctor_id, rating, comment } = req.body;
  if (!doctor_id || !rating) return res.status(400).json({ error: 'doctor_id and rating required' });
  db.prepare('INSERT INTO reviews (user_id, doctor_id, rating, comment) VALUES (?,?,?,?)')
    .run(req.auth.id, doctor_id, rating, comment || null);

  // Recompute aggregate rating for the doctor
  const agg = db.prepare('SELECT AVG(rating) AS avg, COUNT(*) AS c FROM reviews WHERE doctor_id = ?').get(doctor_id);
  db.prepare('UPDATE doctors SET rating = ?, reviews_count = ? WHERE id = ?')
    .run(Math.round(agg.avg * 10) / 10, agg.c, doctor_id);

  res.json({ ok: true });
};

exports.listForDoctor = (req, res) => {
  const rows = db.prepare(`SELECT r.*, u.name AS user_name, u.avatar AS user_avatar
                           FROM reviews r JOIN users u ON u.id=r.user_id
                           WHERE r.doctor_id = ? ORDER BY r.created_at DESC`).all(req.params.doctorId);
  res.json(rows);
};

exports.remove = (req, res) => {
  db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
};
