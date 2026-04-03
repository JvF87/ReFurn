const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, full_name, city } = req.body;
    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'Email, password, and full name are required' });
    }

    const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (existing && !existing.is_guest) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    let userId;

    if (existing && existing.is_guest) {
      // Upgrade guest to full account
      db.prepare('UPDATE users SET password_hash = ?, full_name = ?, city = ?, is_guest = 0 WHERE id = ?')
        .run(password_hash, full_name, city || existing.city || '', existing.id);
      userId = existing.id;
    } else {
      const result = db.prepare(
        'INSERT INTO users (email, password_hash, full_name, city) VALUES (?, ?, ?, ?)'
      ).run(email, password_hash, full_name, city || '');
      userId = result.lastInsertRowid;
    }

    const token = jwt.sign(
      { id: userId, email, full_name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { id: userId, email, full_name, city: city || '' }
    });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, full_name: user.full_name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { id: user.id, email: user.email, full_name: user.full_name, city: user.city, phone: user.phone }
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

module.exports = router;
