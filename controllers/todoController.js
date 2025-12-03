const { db } = require('../config/db.js');

// Create a todo
exports.createTodo = (req, res) => {
  const { title, description } = req.body;
  const userId = req.user.id;

  if (!title) return res.status(400).json({ success: false, message: 'Title is required' });

  const todo = { user_id: userId, title, description: description || '', completed: 0 };
  db.query('INSERT INTO todos SET ?', todo, (err, results) => {
    if (err) {
      console.error('DB error (createTodo):', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    return res.status(201).json({ success: true, id: results.insertId, todo: { id: results.insertId, ...todo } });
  });
};

// Get all todos with pagination
exports.getTodos = (req, res) => {
  const userId = req.user.id;
  const limit = Math.min(parseInt(req.query.limit) || 10, 100); // default 10, max 100
  const offset = parseInt(req.query.offset) || 0; // default 0

  // Get total count
  db.query('SELECT COUNT(*) as total FROM todos WHERE user_id = ?', [userId], (err, countResults) => {
    if (err) {
      console.error('DB error (getTodos count):', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }

    const total = countResults[0].total;

    // Get paginated results
    db.query('SELECT id, title, description, completed, created_at FROM todos WHERE user_id = ? ORDER BY id DESC LIMIT ? OFFSET ?', [userId, limit, offset], (err, results) => {
      if (err) {
        console.error('DB error (getTodos):', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      return res.status(200).json({ success: true, todos: results, total, limit, offset });
    });
  });
};

// Get single todo by id
exports.getTodo = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  db.query('SELECT id, title, description, completed, created_at FROM todos WHERE id = ? AND user_id = ?', [id, userId], (err, results) => {
    if (err) {
      console.error('DB error (getTodo):', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    if (results.length === 0) return res.status(404).json({ success: false, message: 'Todo not found' });
    return res.status(200).json({ success: true, todo: results[0] });
  });
};

// Update todo
exports.updateTodo = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { title, description, completed } = req.body;
  const updates = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (completed !== undefined) updates.completed = completed ? 1 : 0;

  if (Object.keys(updates).length === 0) return res.status(400).json({ success: false, message: 'No fields to update' });

  db.query('UPDATE todos SET ? WHERE id = ? AND user_id = ?', [updates, id, userId], (err, results) => {
    if (err) {
      console.error('DB error (updateTodo):', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    if (results.affectedRows === 0) return res.status(404).json({ success: false, message: 'Todo not found' });
    return res.status(200).json({ success: true, message: 'Todo updated' });
  });
};

// Delete todo
exports.deleteTodo = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  db.query('DELETE FROM todos WHERE id = ? AND user_id = ?', [id, userId], (err, results) => {
    if (err) {
      console.error('DB error (deleteTodo):', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    if (results.affectedRows === 0) return res.status(404).json({ success: false, message: 'Todo not found' });
    return res.status(200).json({ success: true, message: 'Todo deleted' });
  });
};
