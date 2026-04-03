const express = require('express');
const db = require('../db');
const { adminRequired } = require('../middleware/auth');

const router = express.Router();

router.use(adminRequired);

// Stats
router.get('/stats', (req, res) => {
  try {
    const total = db.prepare('SELECT COUNT(*) as count FROM listings').get().count;
    const pending = db.prepare("SELECT COUNT(*) as count FROM listings WHERE status = 'pending'").get().count;
    const active = db.prepare("SELECT COUNT(*) as count FROM listings WHERE status = 'listed'").get().count;
    const sold = db.prepare("SELECT COUNT(*) as count FROM listings WHERE status = 'sold'").get().count;
    const accepted = db.prepare("SELECT COUNT(*) as count FROM listings WHERE status = 'accepted'").get().count;
    const collected = db.prepare("SELECT COUNT(*) as count FROM listings WHERE status = 'collected'").get().count;
    res.json({ total, pending, active, sold, accepted, collected });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Get all listings (with optional status filter)
router.get('/listings', (req, res) => {
  try {
    const { status } = req.query;
    let query = 'SELECT l.*, u.full_name as seller_name, u.email as seller_email, u.phone as seller_phone FROM listings l JOIN users u ON l.user_id = u.id';
    const params = [];
    if (status) {
      query += ' WHERE l.status = ?';
      params.push(status);
    }
    query += ' ORDER BY l.created_at DESC';
    const listings = db.prepare(query).all(...params);
    res.json(listings.map(l => ({ ...l, images: JSON.parse(l.images) })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// Update listing (appraise, change status, set resale price)
router.put('/listings/:id', (req, res) => {
  try {
    const { status, appraisal_price, appraisal_notes, resale_price } = req.body;
    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });

    const updates = [];
    const params = [];

    if (status) { updates.push('status = ?'); params.push(status); }
    if (appraisal_price !== undefined) { updates.push('appraisal_price = ?'); params.push(Number(appraisal_price)); }
    if (appraisal_notes !== undefined) { updates.push('appraisal_notes = ?'); params.push(appraisal_notes); }
    if (resale_price !== undefined) { updates.push('resale_price = ?'); params.push(Number(resale_price)); }

    if (updates.length === 0) return res.status(400).json({ error: 'No updates provided' });

    params.push(req.params.id);
    db.prepare(`UPDATE listings SET ${updates.join(', ')} WHERE id = ?`).run(...params);

    const updated = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
    res.json({ ...updated, images: JSON.parse(updated.images) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update listing' });
  }
});

module.exports = router;
