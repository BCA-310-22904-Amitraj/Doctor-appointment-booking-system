const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { sign } = require('../utils/jwt');


const crypto = require('crypto');
const { sendMail } = require('../utils/sendMail');
/**
 * Signup
 */
// exports.signup = (req, res) => {
//   const { name, email, password, phone, role = 'user' } = req.body;

//   if (!name || !email || !password) {
//     return res.status(400).json({
//       error: 'name, email, password required',
//     });
//   }

//   if (password.length < 6) {
//     return res.status(400).json({
//       error: 'Password must be at least 6 characters',
//     });
//   }

//   const hashed = bcrypt.hashSync(password, 10);

//   const table = role === 'doctor' ? 'doctors' : 'users';

//   db.get(
//     `SELECT * FROM ${table} WHERE email = ?`,
//     [email],
//     (err, existingUser) => {
//       if (err) {
//         console.error(err.message);
//         return res.status(500).json({
//           error: 'Database error',
//         });
//       }

//       if (existingUser) {
//         return res.status(409).json({
//           error: 'Email already registered',
//         });
//       }

//       db.run(
//         `INSERT INTO ${table} (name, email, password, phone)
//          VALUES (?, ?, ?, ?)`,
//         [name, email, hashed, phone || null],
//         function (err) {
//           if (err) {
//             console.error(err.message);

//             return res.status(500).json({
//               error: 'Failed to create account',
//             });
//           }

//           const token = sign({
//             id: this.lastID,
//             role,
//             email,
//           });

//           return res.json({
//             token,
//             user: {
//               id: this.lastID,
//               name,
//               email,
//               role,
//             },
//           });
//         }
//       );
//     }
//   );
// };


exports.signup = (req, res) => {
  const { name, email, password, phone, role = 'user' } = req.body;

  // Validation
  if (!name || !email || !password || !phone) {
    return res.status(400).json({
      error: 'All fields are required',
    });
  }

  // Name validation
  if (!/^[A-Za-z\s]+$/.test(name)) {
    return res.status(400).json({
      error: 'Name should contain only letters',
    });
  }

  // Email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      error: 'Invalid email address',
    });
  }

  // Phone validation
  if (!/^[0-9]{10}$/.test(phone)) {
    return res.status(400).json({
      error: 'Phone number must be 10 digits',
    });
  }

  // Strong password validation
  if (
    !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(password)
  ) {
    return res.status(400).json({
      error:
        'Password must contain uppercase, lowercase, number and special character',
    });
  }

  const hashed = bcrypt.hashSync(password, 10);

  // Table selection
  let table = 'users';

  if (role === 'doctor') {
    table = 'doctors';
  }

  if (role === 'admin') {
    table = 'admins';
  }

  db.get(
    `SELECT * FROM ${table} WHERE email = ?`,
    [email],
    (err, existingUser) => {

      if (err) {
        console.error(err.message);

        return res.status(500).json({
          error: 'Database error',
        });
      }

      if (existingUser) {
        return res.status(409).json({
          error: 'Email already registered',
        });
      }

      db.run(
        `INSERT INTO ${table}
        (name, email, password, phone)
        VALUES (?, ?, ?, ?)`,

        [name, email, hashed, phone],

        function (err) {

          if (err) {
            console.error(err.message);

            return res.status(500).json({
              error: 'Failed to create account',
            });
          }

          const token = sign({
            id: this.lastID,
            role,
            email,
          });

          return res.json({
            token,

            user: {
              id: this.lastID,
              name,
              email,
              role,
            },
          });
        }
      );
    }
  );
};

/**
 * Login
 */
exports.login = (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: 'email & password required',
    });
  }

  const lookups = role
    ? [{ table: role + 's', role }]
    : [
        { table: 'admins', role: 'admin' },
        { table: 'doctors', role: 'doctor' },
        { table: 'users', role: 'user' },
      ];

  const tryLogin = (index = 0) => {
    if (index >= lookups.length) {
      return res.status(401).json({
        error: 'Profile Not Match ',
      });
    }

    const { table, role: userRole } = lookups[index];

    db.get(
      `SELECT * FROM ${table} WHERE email = ?`,
      [email],
      (err, row) => {
        if (err) {
          console.error(err.message);

          return res.status(500).json({
            error: 'Database error',
          });
        }

        if (row && bcrypt.compareSync(password, row.password)) {
          if (row.blocked) {
            return res.status(403).json({
              error: 'Account blocked',
            });
          }

          const token = sign({
            id: row.id,
            role: userRole,
            email: row.email,
          });

          delete row.password;

          return res.json({
            token,
            user: {
              ...row,
              role: userRole,
            },
          });
        }

        tryLogin(index + 1);
      }
    );
  };

  tryLogin();
};

/**
 * Current User
 */
exports.me = (req, res) => {
  const { id, role } = req.auth;

  const table =
    role === 'admin'
      ? 'admins'
      : role === 'doctor'
      ? 'doctors'
      : 'users';

  db.get(
    `SELECT * FROM ${table} WHERE id = ?`,
    [id],
    (err, row) => {
      if (err) {
        console.error(err.message);

        return res.status(500).json({
          error: 'Database error',
        });
      }

      if (!row) {
        return res.status(404).json({
          error: 'Not found',
        });
      }

      delete row.password;

      res.json({
        user: {
          ...row,
          role,
        },
      });
    }
  );
};

exports.forgotPassword = async (req, res) => {

  const { email } = req.body;

  db.get(
    'SELECT * FROM users WHERE email=?',
    [email],
    async (err, user) => {

      if (!user) {
        return res.status(404).json({
          error: 'Email not found'
        });
      }

      const token =
        crypto.randomBytes(32).toString('hex');

      const expiry =
        Date.now() + 60 * 60 * 1000;

      db.run(
        `
        UPDATE users
        SET reset_token=?,
            reset_token_expiry=?
        WHERE id=?
        `,
        [token, expiry, user.id]
      );

      const link =
        `${process.env.FRONTEND_URL}/reset-password/${token}`;


     await sendMail(
  email,
  'Reset Your DocFlix Password',
  `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <title>DocFlix Password Reset</title>
  </head>
  <body style="margin:0;padding:0;background:#f8fafc;font-family:Arial,sans-serif;">

    <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
      <tr>
        <td align="center">

          <table width="600" cellpadding="0" cellspacing="0"
            style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">

            <!-- Header -->
            <tr>
              <td align="center"
                style="background:linear-gradient(135deg,#2563eb,#1d4ed8);padding:30px;">
                <h1 style="color:#ffffff;margin:0;font-size:30px;">
                  🩺 DocFlix
                </h1>
                <p style="color:#dbeafe;margin-top:8px;">
                  Your Trusted Healthcare Companion
                </p>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td style="padding:40px;">

                <h2 style="margin-top:0;color:#0f172a;">
                  Reset Your Password
                </h2>

                <p style="color:#475569;line-height:1.7;">
                  We received a request to reset the password associated with your
                  DocFlix account.
                </p>

                <p style="color:#475569;line-height:1.7;">
                  Click the button below to create a new password. This link is
                  valid for <strong>60 minutes</strong>.
                </p>

                <div style="text-align:center;margin:35px 0;">
                  <a href="${link}"
                    style="
                      background:#2563eb;
                      color:white;
                      text-decoration:none;
                      padding:14px 32px;
                      border-radius:8px;
                      display:inline-block;
                      font-weight:bold;
                      font-size:16px;
                    ">
                    Reset Password
                  </a>
                </div>

                <p style="color:#64748b;font-size:14px;">
                  If you did not request a password reset, please ignore this email.
                  Your account remains secure.
                </p>

                <hr style="border:none;border-top:1px solid #e2e8f0;margin:30px 0;">

                <p style="color:#94a3b8;font-size:12px;word-break:break-all;">
                  If the button doesn't work, copy and paste this link into your browser:
                </p>

                <p style="color:#2563eb;font-size:12px;word-break:break-all;">
                  ${link}
                </p>

              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="background:#f8fafc;padding:20px;text-align:center;border-top:1px solid #e2e8f0;">

                <p style="margin:0;color:#64748b;font-size:13px;">
                  © ${new Date().getFullYear()} DocFlix. All rights reserved.
                </p>

                <p style="margin-top:8px;color:#94a3b8;font-size:12px;">
                  Secure Healthcare Appointment Management Platform
                </p>

              </td>
            </tr>

          </table>

        </td>
      </tr>
    </table>

  </body>
  </html>
  `
);

      res.json({
        message:
          'Password reset link sent'
      });
    }
  );
};


exports.resetPassword = (req, res) => {

  const { token, password } = req.body;

  db.get(
    `
    SELECT *
    FROM users
    WHERE reset_token=?
    `,
    [token],
    async (err, user) => {

      if (!user) {
        return res.status(400).json({
          error: 'Invalid token'
        });
      }

      if (
        Date.now() >
        Number(user.reset_token_expiry)
      ) {
        return res.status(400).json({
          error: 'Token expired'
        });
      }

      const hash =
        await bcrypt.hash(password, 10);

      db.run(
        `
        UPDATE users
        SET password=?,
            reset_token=NULL,
            reset_token_expiry=NULL
        WHERE id=?
        `,
        [hash, user.id]
      );

      res.json({
        message:
          'Password reset successful'
      });
    }
  );
};