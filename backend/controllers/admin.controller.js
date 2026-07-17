const db = require('../config/db');

// exports.stats = (_req, res) => {

//   db.get(
//     'SELECT COUNT(*) AS c FROM users',
//     [],
//     (err, userRow) => {

//       if (err) {
//         return res.status(500).json({
//           error: err.message
//         });
//       }

//       db.get(
//         'SELECT COUNT(*) AS c FROM doctors',
//         [],
//         (err, doctorRow) => {

//           if (err) {
//             return res.status(500).json({
//               error: err.message
//             });
//           }

//           db.get(
//             'SELECT COUNT(*) AS c FROM appointments',
//             [],
//             (err, appointmentRow) => {

//               if (err) {
//                 return res.status(500).json({
//                   error: err.message
//                 });
//               }

//               db.get(
//                 `
//                 SELECT COALESCE(SUM(d.fees), 0) AS r
//                 FROM appointments a
//                 JOIN doctors d
//                 ON d.id = a.doctor_id
//                 WHERE a.status = 'completed'
//                 `,
//                 [],
//                 (err, revenueRow) => {

//                   if (err) {
//                     return res.status(500).json({
//                       error: err.message
//                     });
//                   }

//                   db.all(
//                     `
//                     SELECT
//                       substr(date,1,10) AS day,
//                       COUNT(*) AS c
//                     FROM appointments
//                     GROUP BY day
//                     ORDER BY day ASC
//                     LIMIT 14
//                     `,
//                     [],
//                     (err, byDay) => {

//                       if (err) {
//                         return res.status(500).json({
//                           error: err.message
//                         });
//                       }

//                       res.json({
//                         users: userRow.c,
//                         doctors: doctorRow.c,
//                         appointments: appointmentRow.c,
//                         revenue: revenueRow.r,
//                         byDay
//                       });
//                     }
//                   );
//                 }
//               );
//             }
//           );
//         }
//       );
//     }
//   );
// };

exports.stats = (_req, res) => {

  db.get(
    'SELECT COUNT(*) AS c FROM users',
    [],
    (err, userRow) => {

      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      db.get(
        'SELECT COUNT(*) AS c FROM doctors',
        [],
        (err, doctorRow) => {

          if (err) {
            return res.status(500).json({
              error: err.message
            });
          }

          db.get(
            'SELECT COUNT(*) AS c FROM appointments',
            [],
            (err, appointmentRow) => {

              if (err) {
                return res.status(500).json({
                  error: err.message
                });
              }

              // Revenue Calculation
              db.get(
                `
                SELECT COALESCE(SUM(d.fees), 0) AS r
                FROM appointments a
                JOIN doctors d
                ON d.id = a.doctor_id
                WHERE a.payment_status IN ('paid', 'pending_at_clinic', 'completed')
                `,
                [],
                (err, revenueRow) => {

                  if (err) {
                    return res.status(500).json({
                      error: err.message
                    });
                  }

                  // Appointments by day
                  db.all(
                    `
                    SELECT
                      substr(date,1,10) AS day,
                      COUNT(*) AS c
                    FROM appointments
                    GROUP BY day
                    ORDER BY day ASC
                    LIMIT 14
                    `,
                    [],
                    (err, byDay) => {

                      if (err) {
                        return res.status(500).json({
                          error: err.message
                        });
                      }

                      // Payment stats
                      db.get(
                        `
                        SELECT 
                          COUNT(CASE WHEN payment_method = 'online' THEN 1 END) AS onlinePayments,
                          COUNT(CASE WHEN payment_method = 'clinic' THEN 1 END) AS clinicPayments
                        FROM appointments
                        `,
                        [],
                        (err, paymentStats) => {

                          if (err) {
                            return res.status(500).json({
                              error: err.message
                            });
                          }

                          res.json({
                            users: userRow.c,
                            doctors: doctorRow.c,
                            appointments: appointmentRow.c,
                            revenue: revenueRow.r,
                            onlinePayments: paymentStats.onlinePayments,
                            clinicPayments: paymentStats.clinicPayments,
                            byDay
                          });

                        }
                      );
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
};

exports.users = (_req, res) => {

  db.all(
    `
    SELECT
      id,
      name,
      email,
      phone,
      blocked,
      created_at
    FROM users
    ORDER BY id DESC
    `,
    [],
    (err, rows) => {

      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      res.json(rows);
    }
  );
};



exports.doctors = (_req, res) => {

  db.all(
    `
    SELECT
      id,
      name,
      email,
      specialization,
      fees,
      rating,
      approved,
      blocked,
      created_at
    FROM doctors
    ORDER BY id DESC
    `,
    [],
    (err, rows) => {

      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      res.json(rows);
    }
  );
};



exports.toggleUserBlock = (req, res) => {

  db.get(
    'SELECT blocked FROM users WHERE id = ?',
    [req.params.id],

    (err, user) => {

      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      if (!user) {
        return res.status(404).json({
          error: 'User not found'
        });
      }

      db.run(
        'UPDATE users SET blocked = ? WHERE id = ?',
        [user.blocked ? 0 : 1, req.params.id],

        function (err) {

          if (err) {
            return res.status(500).json({
              error: err.message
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



exports.deleteUser = (req, res) => {

  db.run(
    'DELETE FROM users WHERE id = ?',
    [req.params.id],

    function (err) {

      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      res.json({
        ok: true
      });
    }
  );
};



exports.toggleDoctorBlock = (req, res) => {

  db.get(
    'SELECT blocked FROM doctors WHERE id = ?',
    [req.params.id],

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

      db.run(
        'UPDATE doctors SET blocked = ? WHERE id = ?',
        [doctor.blocked ? 0 : 1, req.params.id],

        function (err) {

          if (err) {
            return res.status(500).json({
              error: err.message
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



exports.approveDoctor = (req, res) => {

  db.run(
    'UPDATE doctors SET approved = 1 WHERE id = ?',
    [req.params.id],

    function (err) {

      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      res.json({
        ok: true
      });
    }
  );
};


exports.getReviews = (_req, res) => {

  db.all(
    `
    SELECT
      r.id,
      r.comment,
      r.rating,
      r.approved,
      r.created_at,
      u.name AS user_name,
      d.name AS doctor_name
    FROM reviews r
    LEFT JOIN users u
    ON u.id = r.user_id
    LEFT JOIN doctors d
    ON d.id = r.doctor_id
    ORDER BY r.id DESC
    `,
    [],
    (err, rows) => {

      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      res.json(rows);
    }
  );
};



exports.approveReview = (req, res) => {
console.log('Approving review', req.params.id);
  db.run(
    `
    UPDATE reviews
    SET approved = 1
    WHERE id = ?
    `,
    [req.params.id],

    function (err) {

      if (err) {
        return res.status(500).json({
          error: err.message
        });
      }

      res.json({
        ok: true,
        message: 'Review approved'
      });
    }
  );
};