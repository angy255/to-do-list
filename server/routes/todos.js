const express = require('express');
const db = require('../db');

const router = express.Router();

// Middleware: require authentication for all todo routes
function requireAuth(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ error: 'Authentication required' });
}

router.use(requireAuth);

// GET /api/todos — list all todos for the logged-in user
router.get('/', (req, res) => {
  try {
    const todos = db.prepare(
      'SELECT id, title, details, completed, created_at FROM todos WHERE user_id = ? ORDER BY created_at DESC'
    ).all(req.user.id);

    // Convert completed from 0/1 to boolean
    const formatted = todos.map((t) => ({ ...t, completed: !!t.completed }));
    return res.json({ todos: formatted });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

// POST /api/todos — create a new todo
router.post('/', (req, res) => {
  const { title } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }

  try {
    const result = db.prepare(
      'INSERT INTO todos (user_id, title) VALUES (?, ?)'
    ).run(req.user.id, title.trim());

    const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(result.lastInsertRowid);
    return res.status(201).json({ todo: { ...todo, completed: !!todo.completed } });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create todo' });
  }
});

// PATCH /api/todos/:id — toggle complete/incomplete OR update details
router.patch('/:id', (req, res) => {
  const { id } = req.params;

  try {
    const todo = db.prepare(
      'SELECT * FROM todos WHERE id = ? AND user_id = ?'
    ).get(id, req.user.id);

    if (!todo) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    // If body has 'details', update details; otherwise toggle completed
    if (req.body && typeof req.body.details === 'string') {
      db.prepare('UPDATE todos SET details = ? WHERE id = ?').run(req.body.details, id);
      const updated = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);
      return res.json({ todo: { ...updated, completed: !!updated.completed } });
    }

    const newCompleted = todo.completed ? 0 : 1;
    db.prepare('UPDATE todos SET completed = ? WHERE id = ?').run(newCompleted, id);

    return res.json({
      todo: { ...todo, completed: !!newCompleted },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update todo' });
  }
});

// DELETE /api/todos/completed — delete only completed todos
router.delete('/completed', (req, res) => {
  try {
    const result = db.prepare(
      'DELETE FROM todos WHERE user_id = ? AND completed = 1'
    ).run(req.user.id);
    return res.json({ message: `${result.changes} completed todo(s) cleared` });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to clear completed todos' });
  }
});

// DELETE /api/todos/:id — delete a single todo
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  try {
    const result = db.prepare(
      'DELETE FROM todos WHERE id = ? AND user_id = ?'
    ).run(id, req.user.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    return res.json({ message: 'Todo deleted' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete todo' });
  }
});

// DELETE /api/todos — clear all todos for the user
router.delete('/', (req, res) => {
  try {
    db.prepare('DELETE FROM todos WHERE user_id = ?').run(req.user.id);
    return res.json({ message: 'All todos cleared' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to clear todos' });
  }
});

module.exports = router;
