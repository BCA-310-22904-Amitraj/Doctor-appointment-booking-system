const r = require('express').Router();
const c = require('../controllers/review.controller');
const { requireAuth } = require('../middleware/auth');
r.post('/', requireAuth(['user']), c.create);
r.get('/:doctorId', c.listForDoctor);
r.delete('/:id', requireAuth(['admin']), c.remove);
module.exports = r;
5