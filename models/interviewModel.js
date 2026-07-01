const db = require('../database/database');
const logger = require('../utils/logger');

function getAllInterviews() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM interviews ORDER BY created_at DESC', (error, rows) => {
      if (error) return reject(error);
      resolve(rows);
    });
  });
}

function createInterview(data) {
  return new Promise((resolve, reject) => {
    const candidateName = String(data.candidate_name || '').trim();
    const company = String(data.company || '').trim();
    const interviewDate = String(data.interview_date || '').trim();
    const mode = String(data.mode || '').trim();
    const status = String(data.status || '').trim().toLowerCase();

    if (!candidateName || !company || !interviewDate || !mode || !status) {
      return reject(new Error('Candidate name, company, interview date, mode, and status are required'));
    }

    const createdAt = new Date().toISOString();

    db.run(
      'INSERT INTO interviews (candidate_name, company, interview_date, mode, status, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [candidateName, company, interviewDate, mode, status, createdAt],
      function (error) {
        if (error) return reject(error);
        logger.info('Interview Scheduled', { candidateName, company, status });
        resolve({ id: this.lastID, candidate_name: candidateName, company, interview_date: interviewDate, mode, status, created_at: createdAt });
      }
    );
  });
}

function updateInterview(id, data) {
  return new Promise((resolve, reject) => {
    const candidateName = String(data.candidate_name || '').trim();
    const company = String(data.company || '').trim();
    const interviewDate = String(data.interview_date || '').trim();
    const mode = String(data.mode || '').trim();
    const status = String(data.status || '').trim().toLowerCase();

    db.run(
      'UPDATE interviews SET candidate_name = ?, company = ?, interview_date = ?, mode = ?, status = ? WHERE id = ?',
      [candidateName, company, interviewDate, mode, status, id],
      function (error) {
        if (error) return reject(error);
        if (this.changes === 0) return reject(new Error('Interview not found'));
        logger.info('Interview Updated', { id, status });
        resolve({ id, candidate_name: candidateName, company, interview_date: interviewDate, mode, status });
      }
    );
  });
}

function deleteInterview(id) {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM interviews WHERE id = ?', [id], function (error) {
      if (error) return reject(error);
      if (this.changes === 0) return reject(new Error('Interview not found'));
      resolve({ success: true });
    });
  });
}

module.exports = { getAllInterviews, createInterview, updateInterview, deleteInterview };
