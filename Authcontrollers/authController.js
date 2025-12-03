const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { db } = require('../config/db.js');

// Register user
exports.register = async (req, res) => {
  try {
    const { name, email, password, passwordConfirm } = req.body;

    if (!name || !email || !password || !passwordConfirm) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    if (password !== passwordConfirm) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    db.query('SELECT email FROM users WHERE email = ?', [email], async (error, results) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: 'Database error' });
      }

      if (results.length > 0) {
        return res.status(400).json({ success: false, message: 'Email is already in use' });
      }

      const hashedPassword = await bcrypt.hash(password, 8);

      db.query('INSERT INTO users SET ?', { name, email, password: hashedPassword }, (error, results) => {
        if (error) {
          console.error(error);
          return res.status(500).json({ success: false, message: 'Database error' });
        }

        return res.status(201).json({ success: true, message: 'User registered successfully' });
      });
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    db.query('SELECT * FROM users WHERE email = ?', [email], async (error, results) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: 'Database error' });
      }

      if (results.length === 0) {
        return res.status(401).json({ success: false, message: 'Email or password is incorrect' });
      }

      const user = results[0];
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res.status(401).json({ success: false, message: 'Email or password is incorrect' });
      }

      const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });

      return res.status(200).json({ success: true, message: 'Login successful', token, user: { id: user.id, name: user.name, email: user.email } });
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// Delete user (requires authentication)
exports.deleteUser = (req, res) => {
  try {
    const userId = req.user.id;

    db.query('DELETE FROM users WHERE id = ?', [userId], (error, results) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: 'Database error' });
      }

      if (results.affectedRows === 0) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      return res.status(200).json({ success: true, message: 'User deleted successfully' });
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
