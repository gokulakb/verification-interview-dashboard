const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = path.join(__dirname, 'verification.db');
const db = new sqlite3.Database(dbPath, (error) => {
  if (error) {
    console.error('Unable to open SQLite database', error.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

module.exports = db;
