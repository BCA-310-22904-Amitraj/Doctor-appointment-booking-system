const r = require('express').Router();
const c = require('../controllers/specialization.controller');
const { requireAuth } = require('../middleware/auth');
r.get('/', c.list);
r.post('/', requireAuth(['admin']), c.create);
r.put('/:id', requireAuth(['admin']), c.update);
r.delete('/:id', requireAuth(['admin']), c.remove);
module.exports = r;
