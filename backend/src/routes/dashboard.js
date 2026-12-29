const express = require('express');
const { collections } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const [pages, settings, adminUsers, blogPosts] = await Promise.all([
      cols.pages.countDocuments({}),
      cols.settings.countDocuments({}),
      cols.adminUsers.countDocuments({}),
      cols.blogPosts.countDocuments({}),
    ]);
    const recent = (await cols.pages.find({})).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')).slice(0, 5).map((d) => ({
      slug: d._id,
      title: d.title || d._id,
      status: d.status || 'draft',
      updatedAt: d.updatedAt || null,
    }));
    return res.json({
      pageCount: pages,
      settingsCount: settings,
      adminUserCount: adminUsers,
      blogPostCount: blogPosts,
      recentPages: recent,
      // No submissions/leads collection exists yet; kept for API compatibility.
      newSubmissions: 0,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
