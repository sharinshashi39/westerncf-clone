// Content registry: grouped inventory of EVERYTHING manageable on the
// public website, with the CRUD route for each group. Nothing escapes:
// if it renders on the site, it appears here with a management path.
const express = require('express');
const { collections } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/content/registry', requireAuth, async (req, res, next) => {
  try {
    const cols = await collections();
    const [pages, blogPosts, writers, categories, tags, submissions, newSubmissions, adminUsers, settings, menus, employees, teams] =
      await Promise.all([
        cols.pages.find({}),
        cols.blogPosts.countDocuments({}),
        cols.writers.countDocuments({}),
        cols.categories.countDocuments({}),
        cols.tags.countDocuments({}),
        cols.submissions.countDocuments({}),
        cols.submissions.countDocuments({ status: 'new' }),
        cols.adminUsers.countDocuments({}),
        cols.settings.findOne({ _id: 'main' }),
        cols.menus.findOne({ _id: 'main' }),
        cols.teamMembers.countDocuments({}),
        cols.teams.countDocuments({}),
      ]);
    const pageGroups = {};
    for (const p of pages) pageGroups[p.group || 'Ungrouped'] = (pageGroups[p.group || 'Ungrouped'] || 0) + 1;
    return res.json({
      generatedAt: new Date().toISOString(),
      groups: [
        { group: 'Website Pages', count: pages.length, subgroups: pageGroups, crud: '/api/pages', admin: '/admin/pages', notes: 'Create/duplicate/edit sections/draft/publish/delete. Every section field editable in page editor.' },
        { group: 'Blog Posts (new system)', count: blogPosts, crud: '/api/blog/posts', admin: '/admin/blog', notes: 'Full CRUD + bulk import.' },
        { group: 'Blog Writers', count: writers, crud: '/api/blog/writers', admin: '/admin/writers' },
        { group: 'Blog Categories', count: categories, crud: '/api/blog/categories', admin: '/admin/categories' },
        { group: 'Blog Tags', count: tags, crud: '/api/blog/tags', admin: '/admin/tags' },
        { group: 'Form Submissions / Leads', count: submissions, unread: newSubmissions, crud: '/api/submissions', admin: '/admin/submissions', notes: 'All website forms capture here. Pipeline, assign, notes, bulk, CSV export.' },
        { group: 'Employees & Teams', count: employees, teams, crud: '/api/employees + /api/teams', admin: '/admin/pages/team', notes: 'Employee directory; build teams from existing employees; choose which team shows on the Team page.' },
        { group: 'Media Library', crud: '/api/media', admin: '/admin/media', notes: 'Uploads (single+bulk) + every image used on the website with usage.' },
        { group: 'Site Settings', count: settings ? Object.keys(settings).length : 0, crud: '/api/settings', admin: '/admin/settings', notes: 'Identity, logos, topbar, contact, WhatsApp/call, socials, footer about, copyright, SEO defaults.' },
        { group: 'Menus & Footer Links', crud: '/api/menus', admin: '/admin/settings', notes: 'Header nav + children, footer Menu/Legal columns.', customized: { nav: Boolean(menus?.navCustomized), footer: Boolean(menus?.footerCustomized) } },
        { group: 'Admin Users', count: adminUsers, crud: '/api/admin-users', admin: '/admin/admin-users', notes: 'Super-admin / editor roles.' },
        { group: 'Audit Log', crud: 'internal', notes: 'Submission changes recorded with actor + timestamp.' },
      ],
    });
  } catch (err) { return next(err); }
});

module.exports = router;
