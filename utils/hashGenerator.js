const crypto = require('crypto');

function generateHash(candidateName, company, offerDate, status) {
  const raw = `${candidateName}|${company}|${offerDate}|${status}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function verifyHash(candidateName, company, offerDate, status, storedHash) {
  return generateHash(candidateName, company, offerDate, status) === storedHash;
}

module.exports = { generateHash, verifyHash };
