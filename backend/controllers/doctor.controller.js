const db = require('../config/db');
const bcrypt = require('bcryptjs');

function parseDoctor(d) {
  if (!d) return d;
  const { password, ...safe } = d;
  return {
    ...safe,
    available_days: safe.available_days ? JSON.parse(safe.available_days) : [],
    available_slots: safe.available_slots ? JSON.parse(safe.available_slots) : [],
  };
}

// exports.list = (req, res) => {
//   const {
//     specialization,
//     location,
//     maxFees,
//     minRating,
//     search,
//     page = 1,
//     limit = 12
//   } = req.query;

//   const where = ['1=1'];
//   const params = [];

//   if (specialization) {
//     where.push('specialization = ?');
//     params.push(specialization);
//   }

//   if (location) {
//     where.push('location LIKE ?');
//     params.push(`%${location}%`);
//   }

//   if (maxFees) {
//     where.push('fees <= ?');
//     params.push(Number(maxFees));
//   }

//   if (minRating) {
//     where.push('rating >= ?');
//     params.push(Number(minRating));
//   }

//   if (search) {
//     where.push('(name LIKE ? OR specialization LIKE ? OR clinic_name LIKE ?)');
//     params.push(`%${search}%`, `%${search}%`, `%${search}%`);
//   }

//   const offset = (Number(page) - 1) * Number(limit);

//   const total = db.prepare(`
//     SELECT COUNT(*) as c
//     FROM doctors
//     WHERE ${where.join(' AND ')}
//   `).get(...params).c;

//   const rows = db.prepare(`
//     SELECT *
//     FROM doctors
    
//   `);
// console.log("Doctor", rows)
//   res.json({
//     total,
//     page: Number(page),
//     limit: Number(limit),
//     doctors: rows.map(parseDoctor)
//   });
// };

exports.list = (req, res) => {

  db.all("SELECT * FROM doctors", [], (err, rows) => {

    if (err) {
      console.log(err);
      return res.status(500).json({
        error: err.message
      });
    }

    console.log("Doctors Data:");
    console.log(rows);

    res.json({
      total: rows.length,
      doctors: rows
    });

  });

};


exports.get = (req, res) => {

 

  db.get(
    'SELECT * FROM doctors WHERE id = ?',
    [req.params.id],
    (err, d) => {

      if (err) {
        console.log(err);
        return res.status(500).json({
          error: err.message
        });
      }

      if (!d) {
        return res.status(404).json({
          error: 'Doctor not found'
        });
      }

      res.json(parseDoctor(d));
    }
  );

};

exports.create = (req, res) => {
  const b = req.body;
  if (!b.name || !b.email || !b.password) return res.status(400).json({ error: 'name, email, password required' });
  const hashed = bcrypt.hashSync(b.password, 10);
  try {
    const result = db.prepare(`INSERT INTO doctors
      (name,email,password,phone,avatar,specialization,education,experience,about,clinic_name,location,fees,available_days,available_slots,approved)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`).run(
      b.name, b.email, hashed, b.phone || null, b.avatar || null, b.specialization || null,
      b.education || null, b.experience || 0, b.about || null, b.clinic_name || null,
      b.location || null, b.fees || 0,
      JSON.stringify(b.available_days || []), JSON.stringify(b.available_slots || [])
    );
    res.json({ id: result.lastInsertRowid });
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) return res.status(409).json({ error: 'Email already used' });
    throw e;
  }
};

exports.update = (req, res) => {

  console.log("\n================ UPDATE DOCTOR API ================\n");

  const id = req.params.id;

  console.log("📌 Doctor ID:", id);
  console.log("📌 Auth Data:", req.auth);
  console.log("📌 Request Body:", JSON.stringify(req.body, null, 2));

  // Authorization Check
  if (
    req.auth.role === "doctor" &&
    req.auth.id !== Number(id)
  ) {
    console.log("❌ Authorization Failed");
    console.log("Logged In Doctor ID:", req.auth.id);
    console.log("Requested Doctor ID:", Number(id));

    return res.status(403).json({
      error: "Forbidden",
    });
  }

  console.log("✅ Authorization Passed");

  const b = req.body;

  // Cloudinary Image
  if (req.file) {
    console.log("📷 Uploaded File:", req.file);
    b.avatar = req.file.path;
    console.log("✅ Avatar URL:", b.avatar);
  } else {
    console.log("ℹ️ No image uploaded");
  }

  const fields = [
    "name",
    "phone",
    "avatar",
    "specialization",
    "education",
    "experience",
    "about",
    "clinic_name",
    "location",
    "fees",
  ];

  const sets = [];
  const params = [];

  console.log("\n=========== FIELD CHECKING ===========");

  fields.forEach((f) => {
    if (b[f] !== undefined) {
      console.log(`✅ ${f}:`, b[f]);

      sets.push(`${f} = ?`);
      params.push(b[f]);
    } else {
      console.log(`❌ ${f}: Not Provided`);
    }
  });

  // Available Days
  if (b.available_days !== undefined) {
    console.log("📅 Available Days:", b.available_days);

    sets.push("available_days = ?");
    params.push(JSON.stringify(b.available_days));
  } else {
    console.log("❌ available_days: Not Provided");
  }

  // Available Slots
  if (b.available_slots !== undefined) {
    console.log("⏰ Available Slots:", b.available_slots);

    sets.push("available_slots = ?");
    params.push(JSON.stringify(b.available_slots));
  } else {
    console.log("❌ available_slots: Not Provided");
  }

  console.log("\n=========== UPDATE DATA ===========");
  console.log("SETS:", sets);
  console.log("PARAMS:", params);

  if (!sets.length) {
    console.log("⚠️ Nothing to update");

    return res.json({
      ok: true,
      message: "No fields to update",
    });
  }

  sets.push("updated_at = datetime('now')");

  params.push(id);

  const query = `
    UPDATE doctors
    SET ${sets.join(", ")}
    WHERE id = ?
  `;

  console.log("\n=========== FINAL QUERY ===========");
  console.log(query);
  console.log("Query Params:", params);

  try {
    const result = db.prepare(query).run(...params);

    console.log("\n=========== DATABASE RESULT ===========");
    console.log(result);
    console.log("Changes:", result.changes);
    console.log("Last Insert Row ID:", result.lastInsertRowid);

    if (result.changes === 0) {
      console.log("⚠️ No doctor found with ID:", id);

      return res.status(404).json({
        error: "Doctor not found",
      });
    }

    console.log("✅ Doctor Updated Successfully");

    res.json({
      ok: true,
      avatar: b.avatar,
      changes: result.changes,
    });

  } catch (err) {

    console.log("\n=========== DATABASE ERROR ===========");
    console.error(err);

    res.status(500).json({
      error: err.message,
    });
  }

};

exports.remove = (req, res) => {
  db.prepare('DELETE FROM doctors WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
};
