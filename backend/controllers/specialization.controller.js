const db = require('../config/db');

exports.list = (_req, res) => res.json(db.prepare('SELECT * FROM specializations ORDER BY name').all());
exports.create = (req, res) => {
  const { name, icon } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  try {
    const r = db.prepare('INSERT INTO specializations (name, icon) VALUES (?, ?)').run(name, icon || null);
    res.json({ id: r.lastInsertRowid });
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) return res.status(409).json({ error: 'Already exists' });
    throw e;
  }
};
exports.update = (req, res) => {
  db.prepare('UPDATE specializations SET name = COALESCE(?, name), icon = COALESCE(?, icon) WHERE id = ?')
    .run(req.body.name, req.body.icon, req.params.id);
  res.json({ ok: true });
};
exports.remove = (req, res) => {
  db.prepare('DELETE FROM specializations WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
};
