const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// One env file for the whole repo: .env.local at the project root
// (shared with the Next.js app). A root .env, if present, overrides it.
const rootEnvLocal = path.join(__dirname, '..', '..', '.env.local');
const rootEnv = path.join(__dirname, '..', '..', '.env');
if (fs.existsSync(rootEnvLocal)) dotenv.config({ path: rootEnvLocal });
if (fs.existsSync(rootEnv)) dotenv.config({ path: rootEnv, override: true });

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { getDatabase } = require('./config/db');
const { UPLOAD_DIR, serveUpload } = require('./services/mediaStorage');

const authRoutes = require('./routes/auth');
const pagesRoutes = require('./routes/pages');
const siteRoutes = require('./routes/site');
const settingsRoutes = require('./routes/settings');
const menusRoutes = require('./routes/menus');
const dashboardRoutes = require('./routes/dashboard');
const mediaRoutes = require('./routes/media');
const adminUsersRoutes = require('./routes/adminUsers');
const blogRoutes = require('./routes/blog');
const blogOperationsRoutes = require('./routes/blogOperations');
const submissionsRoutes = require('./routes/submissions');
const contentRoutes = require('./routes/content');
const teamRoutes = require('./routes/team');

const app = express();
app.set('trust proxy', 1);

const PORT = Number(process.env.PORT || process.env.BACKEND_PORT || 4000);
const ALLOWED_ORIGINS = String(process.env.FRONTEND_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const clean = String(origin).replace(/\/+$/, '');
      return callback(null, ALLOWED_ORIGINS.includes(clean));
    },
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

app.get('/uploads/:filename', serveUpload);
app.use('/uploads', express.static(UPLOAD_DIR));

app.get('/api/health', async (req, res, next) => {
  try {
    const db = await getDatabase();
    res.json({ ok: true, mode: db.mode });
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api', pagesRoutes);
app.use('/api/site', siteRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/menus', menusRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/admin-users', adminUsersRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/blog-ops', blogOperationsRoutes);
app.use('/api', submissionsRoutes);
app.use('/api', contentRoutes);
app.use('/api', teamRoutes);

app.use((err, req, res, next) => {
  console.error('[Backend Error]', err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

getDatabase()
  .then(({ mode }) => {
    app.listen(PORT, () => {
      console.log(`WesternCF Backend listening on port ${PORT} (DB mode: ${mode})`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
