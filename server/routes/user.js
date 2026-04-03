const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

// Get user's own listings
router.get('/listings', authRequired, (req, res) => {
  try {
    const listings = db.prepare(
      'SELECT * FROM listings WHERE user_id = ? ORDER BY created_at DESC'
    ).all(req.user.id);
    res.json(listings.map(l => ({ ...l, images: JSON.parse(l.images) })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// Accept appraisal
router.put('/listings/:id/accept', authRequired, (req, res) => {
  try {
    const listing = db.prepare('SELECT * FROM listings WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    if (listing.status !== 'appraised') return res.status(400).json({ error: 'Listing is not in appraised state' });

    db.prepare("UPDATE listings SET status = 'accepted' WHERE id = ?").run(req.params.id);
    res.json({ message: 'Offer accepted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to accept offer' });
  }
});

// Decline appraisal
router.put('/listings/:id/decline', authRequired, (req, res) => {
  try {
    const listing = db.prepare('SELECT * FROM listings WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    if (listing.status !== 'appraised') return res.status(400).json({ error: 'Listing is not in appraised state' });

    db.prepare("UPDATE listings SET status = 'pending' WHERE id = ?").run(req.params.id);
    res.json({ message: 'Offer declined' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to decline offer' });
  }
});

// Update profile
router.put('/profile', authRequired, (req, res) => {
  try {
    const { full_name, phone, city } = req.body;
    db.prepare('UPDATE users SET full_name = ?, phone = ?, city = ? WHERE id = ?')
      .run(full_name || '', phone || '', city || '', req.user.id);

    const user = db.prepare('SELECT id, email, full_name, phone, city FROM users WHERE id = ?').get(req.user.id);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Change password
router.put('/password', authRequired, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    const valid = await bcrypt.compare(current_password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Current password is incorrect' });

    const hash = await bcrypt.hash(new_password, 10);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, req.user.id);
    res.json({ message: 'Password updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update password' });
  }
});

module.exports = router;
