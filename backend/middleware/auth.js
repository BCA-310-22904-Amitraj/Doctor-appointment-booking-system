/**
 * JWT auth middleware. Supports user, doctor, admin roles.
 *   requireAuth()              -> any logged-in actor
 *   requireAuth(['admin'])     -> admin only
 *   requireAuth(['user','doctor'])
 */
const { verify } = require('../utils/jwt');

function requireAuth(roles) {
  return (req, res, next) => {
    try {
      const header = req.headers.authorization || '';
      const token = header.startsWith('Bearer ') ? header.slice(7) : null;
      if (!token) return res.status(401).json({ error: 'Missing token' });

      const decoded = verify(token);
      req.auth = decoded; // { id, role, email }

      if (roles && roles.length && !roles.includes(decoded.role)) {
        return res.status(403).json({ error: 'Forbidden' });
      }
      next();
    } catch (e) {
      return res.status(401).json({ error: 'Invalid token' });
    }
  };
}

module.exports = { requireAuth };
