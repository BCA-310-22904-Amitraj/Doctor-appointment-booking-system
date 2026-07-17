const r = require('express').Router();
const c = require('../controllers/appointment.controller');
const { requireAuth } = require('../middleware/auth');
r.post('/', requireAuth(['user']), c.book);
r.get('/', requireAuth(), c.list);
r.put('/:id', requireAuth(), c.update);
r.put('/cancel/:id', requireAuth(), c.cancel);
r.put('/:id/reschedule', requireAuth(['user']), c.reschedule);
module.exports = r;
5