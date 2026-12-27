const express = require('express');
const { collections } = require('../config/db');
const { renderPage, renderCountry } = require('../services/render');

const router = express.Router();

router.get('/render/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cols = await collections();
    let html;
    const countryDoc = await cols.studyCountries.findOne({ _id: slug });
    if (countryDoc) {
      html = await renderCountry(slug, cols, 'published');
    } else {
      html = await renderPage(slug, cols, 'published');
    }
    if (!html) {
      return res
        .status(404)
        .set('Content-Type', 'text/html; charset=utf-8')
        .send('<!DOCTYPE html><html><head><title>404</title></head><body><h1>404 Not Found</h1></body></html>');
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(html);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
