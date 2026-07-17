const r = require('express').Router();
const c = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth');
r.post('/signup', c.signup);
r.post('/login', c.login);
r.get('/me', requireAuth(), c.me);

r.post(
  '/forgot-password',
  c.forgotPassword
);

r.post(
  '/reset-password',
  c.resetPassword
);

module.exports = r;
