const express = require('express');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Simple guest token for demo – replace with real auth in production
router.post('/guest', (req, res) => {
  const userId = uuidv4();
  const token = jwt.sign(
    { userId, name: req.body.name || 'Guest', role: 'guest' },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: '7d' }
  );
  res.json({ token, userId, name: req.body.name || 'Guest' });
});

router.post('/login', (req, res) => {
  const { email, name } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  const userId = Buffer.from(email).toString('base64');
  const token = jwt.sign(
    { userId, email, name: name || email.split('@')[0], role: 'user' },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: '30d' }
  );
  res.json({ token, userId, name: name || email.split('@')[0], email });
});

module.exports = router;
