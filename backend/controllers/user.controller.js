const db = require('../config/db');

exports.getProfile = (req, res) => {

  console.log('AUTH:', req.auth);

  db.get(
    `
    SELECT id, name, email, phone, created_at
    FROM users
    WHERE id = ?
    `,
    [req.auth.id],
    (err, row) => {

      if (err) {

        console.log('DB ERROR:', err);

        return res.status(500).json({
          error: err.message
        });
      }

      console.log('PROFILE ROW:', row);

      res.json(row || {});
    }
  );
};
exports.updateProfile = (req, res) => {
  const { name, phone } = req.body;
  db.prepare('UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone), updated_at = datetime(\'now\') WHERE id = ?')
    .run(name, phone, req.auth.id);
  res.json({ ok: true });
};

exports.listAppointments = (req, res) => {

  const appointments = db.prepare(`
    SELECT a.*, d.name AS doctor_name, d.specialization AS doctor_specialization
    FROM appointments a
    JOIN doctors d ON a.doctor_id = d.id
    WHERE a.user_id = ?
    ORDER BY a.date DESC, a.slot DESC
  `).all(req.auth.id);
  res.json(appointments);

}
  