const r = require('express').Router();
const c = require('../controllers/user.controller');
const { requireAuth } = require('../middleware/auth');
r.get('/profile', requireAuth(['user']), c.getProfile);
r.put('/profile', requireAuth(['user']), c.updateProfile);
module.exports = r;
