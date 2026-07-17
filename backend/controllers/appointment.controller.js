const db = require('../config/db');




exports.book = (req, res) => {

  const {
    doctor_id,
    date,
    slot,
    notes,
    patient_details,
    reason_to_visit,
    amount
  } = req.body;



  if (!doctor_id || !date || !slot) {
    return res.status(400).json({
      error: 'doctor_id, date, slot required'
    });
  }

  if (
    !patient_details ||
    !patient_details.name ||
    !patient_details.mobile
  ) {
    return res.status(400).json({
      error: 'Patient name and mobile required'
    });
  }

  const mobileRegex = /^[6-9]\d{9}$/;

  if (!mobileRegex.test(patient_details.mobile)) {
    return res.status(400).json({
      error: 'Invalid mobile number'
    });
  }

  if (
    !patient_details.age ||
    patient_details.age < 1 ||
    patient_details.age > 120
  ) {
    return res.status(400).json({
      error: 'Valid age required'
    });
  }

  if (
    !patient_details.address ||
    patient_details.address.trim().length < 5
  ) {
    return res.status(400).json({
      error: 'Complete address required'
    });
  }

  if (
    !reason_to_visit ||
    reason_to_visit.trim().length < 3
  ) {
    return res.status(400).json({
      error: 'Reason to visit required'
    });
  }

  try {





    const result = db.prepare(`
      INSERT INTO appointments (
        user_id,
        doctor_id,
        date,
        slot,
        notes,
        patient_name,
        patient_age,
        patient_mobile,
        patient_address,
        reason_to_visit,
        payment_method,
        payment_status,
        appointment_status,
        amount
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.auth.id,
      doctor_id,
      date,
      slot,
      notes || null,

      patient_details.name.trim(),
      parseInt(patient_details.age),

      patient_details.mobile.trim(),

      patient_details.address.trim(),

      reason_to_visit.trim(),

      'offline',
      'pending_at_clinic',
      'pending',
      amount
    );

    res.json({
      success: true,
      appointment_id:
        result.lastInsertRowid,

      message:
        'Appointment booked successfully. Please pay at clinic.'
    });

  } catch (e) {

    if (
      String(e.message).includes('UNIQUE')
    ) {
      return res.status(409).json({
        error: 'Slot already booked'
      });
    }

    console.log(e);

    res.status(500).json({
      error: 'Failed to book appointment'
    });
  }
};

exports.list = (req, res) => {

  const { role, id } = req.auth;

  let query = '';
  let params = [];

  if (role === 'admin') {

    query = `
      SELECT a.*, u.name AS user_name,
      d.name AS doctor_name,
      d.specialization
      FROM appointments a
      JOIN users u ON u.id = a.user_id
      JOIN doctors d ON d.id = a.doctor_id
      ORDER BY a.date DESC, a.slot DESC
    `;

  }

  else if (role === 'doctor') {

    query = `
      SELECT a.*, u.name AS user_name,
      u.phone AS user_phone
      FROM appointments a
      JOIN users u ON u.id = a.user_id
      WHERE a.doctor_id = ?
      ORDER BY a.date DESC, a.slot DESC
    `;

    params = [id];

  }

  else {

    query = `
      SELECT a.*, d.name AS doctor_name,
      d.specialization,
      d.avatar AS doctor_avatar,
      d.clinic_name
      FROM appointments a
      JOIN doctors d ON d.id = a.doctor_id
      WHERE a.user_id = ?
      ORDER BY a.date DESC, a.slot DESC
    `;

    params = [id];

  }

  db.all(query, params, (err, rows) => {

    if (err) {

      console.log(err);

      return res.status(500).json({
        error: err.message
      });

    }

    console.log(rows);

    res.json(rows);

  });

};

exports.update = (req, res) => {

  const {
    appointment_status,
    date,
    slot,
    notes
  } = req.body;

  db.get(
    'SELECT * FROM appointments WHERE id = ?',
    [req.params.id],
    (err, a) => {

      if (err) {

        console.log(err);

        return res.status(500).json({
          error: err.message
        });
      }

      if (!a) {

        return res.status(404).json({
          error: 'Not found'
        });
      }

      const { role, id } = req.auth;

      // USER CHECK
      if (role === 'user' && a.user_id !== id) {

        return res.status(403).json({
          error: 'Forbidden'
        });
      }

      // DOCTOR CHECK
      if (role === 'doctor' && a.doctor_id !== id) {

        return res.status(403).json({
          error: 'Forbidden'
        });
      }

      db.run(
        `
        UPDATE appointments
        SET
          appointment_status = COALESCE(?, appointment_status),
          date = COALESCE(?, date),
          slot = COALESCE(?, slot),
          notes = COALESCE(?, notes)
        WHERE id = ?
        `,
        [
          appointment_status,
          date,
          slot,
          notes,
          req.params.id
        ],
        function(updateErr) {

          if (updateErr) {

            console.log(updateErr);

            return res.status(500).json({
              error: updateErr.message
            });
          }

          res.json({
            ok: true
          });

        }
      );

    }
  );

};

exports.cancel = (req, res) => {

  db.get(
    'SELECT * FROM appointments WHERE id = ?',
    [req.params.id],
    (err, a) => {

      if (err) {

        console.log(err);

        return res.status(500).json({
          error: err.message
        });
      }

      console.log('DATA:', a);

      if (!a) {

        return res.status(404).json({
          error: 'Not found'
        });
      }

      const { role, id } = req.auth;

      console.log('AUTH:', req.auth);

      // USER CHECK
      if (
        role === 'user' &&
        Number(a.user_id) !== Number(id)
      ) {

        console.log('USER ID NOT MATCH');

        return res.status(403).json({
          error: 'Forbidden'
        });
      }

      // DOCTOR CHECK
      if (
        role === 'doctor' &&
        Number(a.doctor_id) !== Number(id)
      ) {

        console.log('DOCTOR ID NOT MATCH');

        return res.status(403).json({
          error: 'Forbidden'
        });
      }

      db.run(
        `
        UPDATE appointments
        SET appointment_status = 'cancelled'
        WHERE id = ?
        `,
        [req.params.id],
        function(err) {

          if (err) {

            console.log(err);

            return res.status(500).json({
              error: err.message
            });
          }

          console.log('CANCEL SUCCESS');

          res.json({
            ok: true
          });
        }
      );
    }
  );
};

exports.reschedule = (req, res) => {

  const appointmentId = req.params.id;

  const { date, slot } = req.body;

  db.get(
    `
      SELECT *
      FROM appointments
      WHERE id = ?
    `,
    [appointmentId],
    (err, appointment) => {

      if (err) {

        return res.status(500).json({
          error: err.message
        });

      }

      if (!appointment) {

        return res.status(404).json({
          error: 'Appointment not found'
        });

      }

      db.get(
        `
          SELECT *
          FROM doctors
          WHERE id = ?
        `,
        [appointment.doctor_id],
        (err, doctor) => {

          if (err) {

            return res.status(500).json({
              error: err.message
            });

          }

          if (!doctor) {

            return res.status(404).json({
              error: 'Doctor not found'
            });

          }

          const availableDays =
            Array.isArray(doctor.available_days)
              ? doctor.available_days
              : JSON.parse(
                  doctor.available_days || '[]'
                );

          const availableSlots =
            Array.isArray(doctor.available_slots)
              ? doctor.available_slots
              : JSON.parse(
                  doctor.available_slots || '[]'
                );

          const selectedDay =
            new Date(date)
              .toLocaleDateString(
                'en-US',
                { weekday: 'short' }
              );

          if (
            !availableDays.includes(selectedDay)
          ) {

            return res.status(400).json({
              error:
                'Doctor not available on this day'
            });

          }

          if (
            !availableSlots.includes(slot)
          ) {

            return res.status(400).json({
              error:
                'Invalid slot selected'
            });

          }

          db.get(
            `
              SELECT *
              FROM appointments
              WHERE doctor_id = ?
              AND date = ?
              AND slot = ?
              AND id != ?
              AND appointment_status != 'cancelled'
            `,
            [
              appointment.doctor_id,
              date,
              slot,
              appointmentId
            ],
            (err, exists) => {

              if (err) {

                return res.status(500).json({
                  error: err.message
                });

              }

              if (exists) {

                return res.status(400).json({
                  error:
                    'Slot already booked'
                });

              }

              db.run(
                `
                  UPDATE appointments
                  SET
                    date = ?,
                    slot = ?
                  WHERE id = ?
                `,
                [
                  date,
                  slot,
                  appointmentId
                ],
                function (err) {

                  if (err) {

                    return res.status(500).json({
                      error: err.message
                    });

                  }

                  res.json({
                    success: true,
                    message:
                      'Appointment rescheduled'
                  });

                }
              );

            }
          );

        }
      );

    }
  );

};