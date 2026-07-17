const r = require('express').Router();
const c = require('../controllers/doctor.controller');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
r.get('/', c.list);

r.get('/:id', c.get);

r.post('/', requireAuth(['admin', 'doctor']), c.create);

r.put(
  '/:id',
  requireAuth(['admin', 'doctor']),
  upload.single('avatar'),
  c.update
);
r.delete('/:id', requireAuth(['admin']), c.remove);
module.exports = r;
