const analyticsModel = require('../models/analyticsModel');
const { exportDashboardCsv } = require('../utils/csvExporter');
const logger = require('../utils/logger');
const db = require('../database/database');

async function dashboard(req, res) {
  try {
    const metrics = await analyticsModel.getDashboardMetrics();
    res.json(metrics);
  } catch (error) {
    logger.error('Dashboard metrics failed', { error: error.message });
    res.status(500).json({ error: error.message });
  }
}

async function funnel(req, res) {
  try {
    const metrics = await analyticsModel.getFunnelMetrics();
    res.json(metrics);
  } catch (error) {
    logger.error('Funnel metrics failed', { error: error.message });
    res.status(500).json({ error: error.message });
  }
}

async function health(req, res) {
  try {
    const healthSnapshot = await analyticsModel.getHealthSnapshot();
    res.json(healthSnapshot);
  } catch (error) {
    logger.error('Health endpoint failed', { error: error.message });
    res.status(500).json({ error: error.message });
  }
}

async function logs(req, res) {
  try {
    res.json(logger.readRecentLogs(200));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function exportCsv(req, res) {
  try {
    const metrics = await analyticsModel.getDashboardMetrics();
    const funnel = await analyticsModel.getFunnelMetrics();
    db.all('SELECT * FROM offers ORDER BY created_at DESC', async (error, offers) => {
      if (error) return res.status(500).json({ error: error.message });
      db.all('SELECT * FROM interviews ORDER BY created_at DESC', async (error, interviews) => {
        if (error) return res.status(500).json({ error: error.message });
        const filePath = await exportDashboardCsv({ offers, interviews, metrics, funnel, timestamp: new Date().toISOString() });
        logger.info('CSV Exported', { count: offers.length + interviews.length });
        res.download(filePath);
      });
    });
  } catch (error) {
    logger.error('CSV export failed', { error: error.message });
    res.status(500).json({ error: error.message });
  }
}

module.exports = { dashboard, funnel, health, logs, exportCsv };
