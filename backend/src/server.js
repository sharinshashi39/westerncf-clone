const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Load root .env.local first (if present), then backend/.env
const rootEnvLocal = path.join(__dirname, '..', '..', '.env.local');
const backendEnv = path.join(__dirname, '..', '..', '.env');
if (fs.existsSync(rootEnvLocal)) dotenv.config({ path: rootEnvLocal });
if (fs.existsSync(backendEnv)) dotenv.config({ path: backendEnv, override: true });

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { getDatabase } = require('./config/db');

const authRoutes = require('./routes/auth');
const pagesRoutes = require('./routes/pages');
const siteRoutes = require('./routes/site');
const teamsRoutes = require('./routes/teams');
const teamMembersRoutes = require('./routes/teamMembers');
const menusRoutes = require('./routes/menus');
const settingsRoutes = require('./routes/settings');
const leadsRoutes = require('./routes/leads');
const itemsRoutes = require('./routes/items');
const mediaRoutes = require('./routes/media');
const adminUsersRoutes = require('./routes/adminUsers');
const studyCountriesRoutes = require('./routes/studyCountries');

const app = express();
const PORT = Number(process.env.PORT || process.env.BACKEND_PORT || 4000);
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';

app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded media files
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/api/health', async (req, res, next) => {
  try {
    const db = await getDatabase();
    res.json({ ok: true, mode: db.mode });
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api', pagesRoutes);
app.use('/api', studyCountriesRoutes);
app.use('/api/site', siteRoutes);
app.use('/api/teams', teamsRoutes);
app.use('/api/team-members', teamMembersRoutes);
app.use('/api/menus', menusRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api', leadsRoutes);
app.use('/api/items', itemsRoutes);
app.use('/api', mediaRoutes);
app.use('/api/admin-users', adminUsersRoutes);

app.use((err, req, res, next) => {
  console.error('[Backend Error]', err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

getDatabase()
  .then(({ mode }) => {
    app.listen(PORT, () => {
      console.log(`WesternCF Backend listening on http://localhost:${PORT} (DB mode: ${mode})`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
