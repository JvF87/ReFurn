const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    cb(null, ext && mime);
  }
});

// Public: get listed items with filters
router.get('/', (req, res) => {
  try {
    const { category, condition, min_price, max_price, sort, page = 1, limit = 12 } = req.query;
    let where = ["status = 'listed'"];
    const params = [];

    if (category) { where.push('category = ?'); params.push(category); }
    if (condition) { where.push('condition = ?'); params.push(condition); }
    if (min_price) { where.push('resale_price >= ?'); params.push(Number(min_price)); }
    if (max_price) { where.push('resale_price <= ?'); params.push(Number(max_price)); }

    let orderBy = 'created_at DESC';
    if (sort === 'price_asc') orderBy = 'resale_price ASC';
    if (sort === 'price_desc') orderBy = 'resale_price DESC';
    if (sort === 'newest') orderBy = 'created_at DESC';

    const offset = (Number(page) - 1) * Number(limit);
    const whereClause = where.join(' AND ');

    const total = db.prepare(`SELECT COUNT(*) as count FROM listings WHERE ${whereClause}`).get(...params).count;
    const listings = db.prepare(
      `SELECT * FROM listings WHERE ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`
    ).all(...params, Number(limit), offset);

    res.json({
      listings: listings.map(l => ({ ...l, images: JSON.parse(l.images) })),
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// Public: get single listing
router.get('/:id', (req, res) => {
  try {
    const listing = db.prepare('SELECT l.*, u.full_name as seller_name, u.city as seller_city FROM listings l JOIN users u ON l.user_id = u.id WHERE l.id = ?').get(req.params.id);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });

    // Related listings
    const related = db.prepare(
      "SELECT * FROM listings WHERE category = ? AND id != ? AND status = 'listed' LIMIT 3"
    ).all(listing.category, listing.id);

    res.json({
      ...listing,
      images: JSON.parse(listing.images),
      related: related.map(r => ({ ...r, images: JSON.parse(r.images) }))
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch listing' });
  }
});

// Auth: create listing
router.post('/', authRequired, upload.array('images', 8), (req, res) => {
  try {
    const { title, description, category, condition, dimensions, asking_price, location, collection_window } = req.body;

    if (!title || !category || !condition) {
      return res.status(400).json({ error: 'Title, category, and condition are required' });
    }
    if (!req.files || req.files.length < 2) {
      return res.status(400).json({ error: 'At least 2 images are required' });
    }

    const images = JSON.stringify(req.files.map(f => `/uploads/${f.filename}`));

    const result = db.prepare(`
      INSERT INTO listings (user_id, title, description, category, condition, dimensions, asking_price, location, images, collection_window)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.user.id, title, description || '', category, condition,
      dimensions || '', Number(asking_price) || 0, location || '',
      images, collection_window || 'Flexible'
    );

    res.status(201).json({ id: result.lastInsertRowid, message: 'Listing submitted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create listing' });
  }
});

// Guest: create listing without auth
router.post('/guest', upload.array('images', 8), (req, res) => {
  try {
    const { title, description, category, condition, dimensions, asking_price, location, collection_window, full_name, email, phone } = req.body;

    if (!title || !category || !condition) {
      return res.status(400).json({ error: 'Title, category, and condition are required' });
    }
    if (!full_name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    if (!req.files || req.files.length < 2) {
      return res.status(400).json({ error: 'At least 2 images are required' });
    }

    // Find or create guest user
    let user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (user && !user.is_guest) {
      return res.status(409).json({ error: 'An account with this email exists. Please log in to submit.' });
    }

    let userId;
    if (user) {
      // Reuse existing guest record, update details
      db.prepare('UPDATE users SET full_name = ?, phone = ?, city = ? WHERE id = ?')
        .run(full_name, phone || '', location || '', user.id);
      userId = user.id;
    } else {
      // Create new guest user
      const result = db.prepare('INSERT INTO users (email, password_hash, full_name, phone, city, is_guest) VALUES (?, ?, ?, ?, ?, 1)')
        .run(email, '', full_name, phone || '', location || '');
      userId = result.lastInsertRowid;
    }

    const images = JSON.stringify(req.files.map(f => `/uploads/${f.filename}`));

    const result = db.prepare(`
      INSERT INTO listings (user_id, title, description, category, condition, dimensions, asking_price, location, images, collection_window)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId, title, description || '', category, condition,
      dimensions || '', Number(asking_price) || 0, location || '',
      images, collection_window || 'Flexible'
    );

    res.status(201).json({ id: result.lastInsertRowid, message: 'Listing submitted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create listing' });
  }
});

// Auth: enquiry on a listing
router.post('/:id/enquire', (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });

    const listing = db.prepare('SELECT id FROM listings WHERE id = ?').get(req.params.id);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });

    db.prepare('INSERT INTO enquiries (listing_id, name, email, phone, message) VALUES (?, ?, ?, ?, ?)')
      .run(req.params.id, name, email, phone || '', message || '');

    res.json({ message: 'Enquiry submitted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit enquiry' });
  }
});

module.exports = router;
