const db = require('../database/database');
const { generateHash, verifyHash } = require('../utils/hashGenerator');
const logger = require('../utils/logger');

function getAllOffers() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM offers ORDER BY created_at DESC', (error, rows) => {
      if (error) return reject(error);
      resolve(rows);
    });
  });
}

function createOffer(data) {
  return new Promise((resolve, reject) => {
    const candidateName = String(data.candidate_name || '').trim();
    const company = String(data.company || '').trim();
    const status = String(data.status || '').trim().toLowerCase();
    const offerDate = String(data.offer_date || '').trim();

    if (!candidateName || !company || !status || !offerDate) {
      return reject(new Error('Candidate name, company, status, and offer date are required'));
    }

    const hash = generateHash(candidateName, company, offerDate, status);
    const createdAt = new Date().toISOString();

    db.run(
      'INSERT INTO offers (candidate_name, company, status, offer_date, accepted_date, hash, verified, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [candidateName, company, status, offerDate, null, hash, 1, createdAt],
      function (error) {
        if (error) return reject(error);
        logger.info('Offer Created', { candidateName, company, status });
        resolve({ id: this.lastID, candidate_name: candidateName, company, status, offer_date: offerDate, accepted_date: null, hash, verified: 1, created_at: createdAt });
      }
    );
  });
}

function updateOfferAcceptance(id, status) {
  return new Promise((resolve, reject) => {
    const acceptedDate = status === 'accepted' ? new Date().toISOString() : null;
    db.get('SELECT * FROM offers WHERE id = ?', [id], (error, existing) => {
      if (error) return reject(error);
      if (!existing) return reject(new Error('Offer not found'));

      const hash = generateHash(existing.candidate_name, existing.company, existing.offer_date, status);
      db.run(
        'UPDATE offers SET status = ?, accepted_date = ?, hash = ?, verified = ? WHERE id = ?',
        [status, acceptedDate, hash, 1, id],
        function (error) {
          if (error) return reject(error);
          const verb = status === 'accepted' ? 'Offer Accepted' : 'Offer Rejected';
          logger.info(verb, { id });
          resolve({ id, status, accepted_date: acceptedDate, hash, verified: 1 });
        }
      );
    });
  });
}

function verifyOffer(id) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM offers WHERE id = ?', [id], (error, offer) => {
      if (error) return reject(error);
      if (!offer) return reject(new Error('Offer not found'));
      const verified = verifyHash(offer.candidate_name, offer.company, offer.offer_date, offer.status, offer.hash);
      const isTampered = !verified;
      db.run('UPDATE offers SET verified = ? WHERE id = ?', [isTampered ? 0 : 1, id], (updateError) => {
        if (updateError) return reject(updateError);
        logger.info(verified ? 'Verification Passed' : 'Verification Failed', { id });
        resolve({ ...offer, verified: isTampered ? 0 : 1, tampered: isTampered });
      });
    });
  });
}

function deleteOffer(id) {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM offers WHERE id = ?', [id], function (error) {
      if (error) return reject(error);
      if (this.changes === 0) return reject(new Error('Offer not found'));
      resolve({ success: true });
    });
  });
}

module.exports = { getAllOffers, createOffer, updateOfferAcceptance, verifyOffer, deleteOffer };
