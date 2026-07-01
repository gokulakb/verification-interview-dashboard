const fs = require('fs');
const path = require('path');

const logDirectory = path.join(__dirname, '..', 'logs');
const logFilePath = path.join(logDirectory, 'app.log');

if (!fs.existsSync(logDirectory)) {
  fs.mkdirSync(logDirectory, { recursive: true });
}

function log(level, message, details = {}) {
  const timestamp = new Date().toISOString();
  const payload = details && Object.keys(details).length ? ` ${JSON.stringify(details)}` : '';
  const line = `[${timestamp}] [${level}] ${message}${payload}\n`;
  fs.appendFileSync(logFilePath, line);
  console.log(line.trim());
}

function readRecentLogs(limit = 100) {
  if (!fs.existsSync(logFilePath)) return [];
  return fs
    .readFileSync(logFilePath, 'utf8')
    .trim()
    .split(/\n/)
    .filter(Boolean)
    .slice(-limit)
    .map((line) => {
      const match = line.match(/^\[(.*?)\]\s\[(.*?)\]\s(.*)$/);
      if (!match) return { timestamp: new Date().toISOString(), level: 'INFO', message: line };
      const [, timestamp, level, message] = match;
      return { timestamp, level, message };
    });
}

module.exports = {
  info: (message, details) => log('INFO', message, details),
  error: (message, details) => log('ERROR', message, details),
  warn: (message, details) => log('WARN', message, details),
  readRecentLogs
};
