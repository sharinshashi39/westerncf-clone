// Notification dispatch for form submissions.
// Store-first rule: the submission is already in the database before this runs.
// Providers (all optional, configured by env):
//   RESEND_API_KEY + NOTIFY_FROM_EMAIL + NOTIFY_TO_EMAIL  -> admin email + visitor auto-reply
//   NOTIFY_WEBHOOK_URL                                    -> POST JSON (WhatsApp/Slack/Zapier bridge)
// Failures are logged on the submission record, never thrown to the visitor.
const { collections } = require('../config/db');

async function sendEmail({ to, subject, html }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFY_FROM_EMAIL;
  if (!key || !from || !to) return { skipped: 'email-not-configured' };
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, subject, html }),
  });
  if (!res.ok) throw new Error(`Resend HTTP ${res.status}`);
  return { sent: true };
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function notifySubmission(sub) {
  const results = {};
  const fieldsHtml = Object.entries(sub.fields || {})
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${esc(k)}</td><td>${esc(Array.isArray(v) ? v.join(', ') : v)}</td></tr>`)
    .join('');
  try {
    results.adminEmail = await sendEmail({
      to: process.env.NOTIFY_TO_EMAIL,
      subject: `New ${sub.formType} lead — ${sub.name || sub.email || sub.phone || sub._id}`,
      html: `<h2>New website lead</h2><p>Form: <b>${esc(sub.formType)}</b> · Page: ${esc(sub.sourcePage)} · ${esc(sub.createdAt)}</p><table>${fieldsHtml}</table><p>Open the admin panel → Submissions to follow up.</p>`,
    });
  } catch (e) { results.adminEmail = { error: e.message }; }
  try {
    if (sub.email) {
      results.autoReply = await sendEmail({
        to: sub.email,
        subject: 'We received your request — Western Consulting Firm',
        html: `<p>Dear ${esc(sub.name || 'there')},</p><p>Thank you for contacting Western Consulting Firm. We have received your request and a counselor will contact you shortly.</p><p>— Western Consulting Firm</p>`,
      });
    }
  } catch (e) { results.autoReply = { error: e.message }; }
  try {
    const hook = process.env.NOTIFY_WEBHOOK_URL;
    if (hook) {
      const res = await fetch(hook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'submission.created', submission: sub }),
      });
      results.webhook = { status: res.status };
    }
  } catch (e) { results.webhook = { error: e.message }; }
  try {
    const cols = await collections();
    await cols.submissions.updateOne({ _id: sub._id }, { $set: { notifications: results, notifiedAt: new Date().toISOString() } });
  } catch { /* record update is best-effort */ }
  return results;
}

module.exports = { notifySubmission };
