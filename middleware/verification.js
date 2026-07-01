const { verifyHash } = require('../utils/hashGenerator');
const logger = require('../utils/logger');

function verifyOfferMiddleware(req, res, next) {
  const { id } = req.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return res.status(400).json({ error: 'Invalid offer id' });
  }

  if (req.body && req.body.candidate_name && req.body.company && req.body.offer_date && req.body.status) {
    const { candidate_name, company, offer_date, status } = req.body;
    const computed = verifyHash(candidate_name, company, offer_date, status, req.body.hash || '');
    req.verification = { valid: computed };
    if (!computed) {
      logger.warn('Verification failed for offer update', { id, candidate_name, company });
    }
  }

  next();
}

module.exports = verifyOfferMiddleware;
