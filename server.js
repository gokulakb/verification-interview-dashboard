const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const { initializeDatabase } = require('./database/createDatabase');
const offerRoutes = require('./routes/offerRoutes');
const interviewRoutes = require('./routes/interviewRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const analyticsController = require('./controllers/analyticsController');

const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/offers', offerRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api', analyticsRoutes);
app.get('/api/export/csv', analyticsController.exportCsv);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/logs', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'logs.html'));
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Database initialization failed', error);
    process.exit(1);
  });
