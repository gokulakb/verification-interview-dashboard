const db = require('./database');
const logger = require('../utils/logger');
const { generateHash } = require('../utils/hashGenerator');

function initializeDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(`
        CREATE TABLE IF NOT EXISTS offers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          candidate_name TEXT NOT NULL,
          company TEXT NOT NULL,
          status TEXT NOT NULL,
          offer_date TEXT NOT NULL,
          accepted_date TEXT,
          hash TEXT NOT NULL,
          verified INTEGER DEFAULT 1,
          created_at TEXT NOT NULL
        )
      `, (error) => {
        if (error) return reject(error);
      });

      db.run(`
        CREATE TABLE IF NOT EXISTS interviews (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          candidate_name TEXT NOT NULL,
          company TEXT NOT NULL,
          interview_date TEXT NOT NULL,
          mode TEXT NOT NULL,
          status TEXT NOT NULL,
          created_at TEXT NOT NULL
        )
      `, (error) => {
        if (error) return reject(error);
      });

      db.get('SELECT COUNT(*) AS count FROM offers', (error, row) => {
        if (error) return reject(error);

        if (row.count > 0) {
          logger.info('Database already seeded');
          return resolve();
        }

        const createdAt = new Date().toISOString();
        const sampleOffers = [
          {
            candidate_name: 'Ava Brooks',
            company: 'Contoso',
            status: 'accepted',
            offer_date: '2026-06-10',
            accepted_date: '2026-06-15',
            verified: 1
          },
          {
            candidate_name: 'Chris Patel',
            company: 'Northwind',
            status: 'pending',
            offer_date: '2026-06-12',
            accepted_date: null,
            verified: 1
          },
          {
            candidate_name: 'Mina Chen',
            company: 'Fabrikam',
            status: 'rejected',
            offer_date: '2026-06-08',
            accepted_date: null,
            verified: 1
          },
          {
            candidate_name: 'Daniel Ruiz',
            company: 'Blue Yonder',
            status: 'signed',
            offer_date: '2026-06-14',
            accepted_date: null,
            verified: 1
          },
          {
            candidate_name: 'Lina Ortiz',
            company: 'Adventure Works',
            status: 'accepted',
            offer_date: '2026-06-09',
            accepted_date: '2026-06-16',
            verified: 1
          },
          {
            candidate_name: 'Ravi Shah',
            company: 'Woodgrove',
            status: 'pending',
            offer_date: '2026-06-17',
            accepted_date: null,
            verified: 0
          }
        ];

        const insertOffer = (offer) => {
          const hash = generateHash(offer.candidate_name, offer.company, offer.offer_date, offer.status);
          return db.run(
            'INSERT INTO offers (candidate_name, company, status, offer_date, accepted_date, hash, verified, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [offer.candidate_name, offer.company, offer.status, offer.offer_date, offer.accepted_date, offer.verified === 0 ? 'tampered-record' : hash, offer.verified, createdAt],
            (error) => {
              if (error) return reject(error);
            }
          );
        };

        sampleOffers.forEach(insertOffer);

        const sampleInterviews = [
          { candidate_name: 'Ava Brooks', company: 'Contoso', interview_date: '2026-06-20', mode: 'Video', status: 'completed' },
          { candidate_name: 'Chris Patel', company: 'Northwind', interview_date: '2026-06-21', mode: 'In Person', status: 'scheduled' },
          { candidate_name: 'Mina Chen', company: 'Fabrikam', interview_date: '2026-06-22', mode: 'Video', status: 'cancelled' },
          { candidate_name: 'Daniel Ruiz', company: 'Blue Yonder', interview_date: '2026-06-24', mode: 'Phone', status: 'scheduled' },
          { candidate_name: 'Lina Ortiz', company: 'Adventure Works', interview_date: '2026-06-25', mode: 'Video', status: 'pending' }
        ];

        sampleInterviews.forEach((interview) => {
          db.run(
            'INSERT INTO interviews (candidate_name, company, interview_date, mode, status, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            [interview.candidate_name, interview.company, interview.interview_date, interview.mode, interview.status, createdAt],
            (error) => {
              if (error) return reject(error);
            }
          );
        });

        logger.info('Default seed data loaded');
        resolve();
      });
    });
  });
}

module.exports = { initializeDatabase, db };
