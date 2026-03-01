import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import TodoItem from '../components/TodoItem';
import ConfirmModal from '../components/ConfirmModal';
import Sidebar from '../components/Sidebar';

export default function Todos() {
  const { user, logout } = useAuth();
  const [todos, setTodos] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [error, setError] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [showClearCheckedModal, setShowClearCheckedModal] = useState(false);

  // Fetch todos on mount
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const res = await fetch('/api/todos', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setTodos(data.todos);
      }
    } catch {
      setError('Failed to load todos');
    }
  };

  const addTodo = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setIsAdding(true);
    setError('');

    try {
      const res = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ title: newTitle.trim() }),
      });

      if (res.ok) {
        const data = await res.json();
        setTodos((prev) => [data.todo, ...prev]);
        setNewTitle('');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to add todo');
      }
    } catch {
      setError('Failed to add todo');
    } finally {
      setIsAdding(false);
    }
  };

  const toggleTodo = async (id) => {
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: 'PATCH',
        credentials: 'include',
      });

      if (res.ok) {
        const data = await res.json();
        setTodos((prev) =>
          prev.map((t) => (t.id === id ? data.todo : t))
        );
      }
    } catch {
      setError('Failed to update todo');
    }
  };

  const deleteTodo = async (id) => {
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (res.ok) {
        setTodos((prev) => prev.filter((t) => t.id !== id));
      }
    } catch {
      setError('Failed to delete todo');
    }
  };

  const clearAll = async () => {
    setShowClearModal(false);

    try {
      const res = await fetch('/api/todos', {
        method: 'DELETE',
        credentials: 'include',
      });

      if (res.ok) {
        setTodos([]);
      }
    } catch {
      setError('Failed to clear todos');
    }
  };

  const updateDetails = async (id, details) => {
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ details }),
      });

      if (res.ok) {
        const data = await res.json();
        setTodos((prev) =>
          prev.map((t) => (t.id === id ? data.todo : t))
        );
      }
    } catch {
      setError('Failed to update details');
    }
  };

  const clearChecked = async () => {
    setShowClearCheckedModal(false);

    try {
      const res = await fetch('/api/todos/completed', {
        method: 'DELETE',
        credentials: 'include',
      });

      if (res.ok) {
        setTodos((prev) => prev.filter((t) => !t.completed));
      }
    } catch {
      setError('Failed to clear completed todos');
    }
  };

  const completedCount = todos.filter((t) => t.completed).length;
  const totalCount = todos.length;

  return (
    <div className="todos-layout">
      <Sidebar todos={todos} />

      <div className="todos-container">
        <header className="todos-header">
          <div className="header-left">
            <h1>My Tasks</h1>
            <span className="greeting">Hello, {user?.name}</span>
          </div>
          <button className="btn-logout" onClick={logout}>
            Sign Out
          </button>
        </header>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={addTodo} className="add-todo-form">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="What needs to be done?"
            className="add-todo-input"
            disabled={isAdding}
            autoFocus
          />
          <button type="submit" className="btn-add" disabled={isAdding || !newTitle.trim()}>
            {isAdding ? 'Adding...' : 'Add'}
          </button>
        </form>

        {totalCount > 0 && (
          <div className="todos-meta">
            <span className="task-count">
              {completedCount} of {totalCount} completed
            </span>
            <div className="meta-actions">
              {completedCount > 0 && (
                <button className="btn-clear-checked" onClick={() => setShowClearCheckedModal(true)}>
                  Clear Checked
                </button>
              )}
              <button className="btn-clear" onClick={() => setShowClearModal(true)}>
                Clear All
              </button>
            </div>
          </div>
        )}

        {totalCount === 0 ? (
          <div className="empty-state">
            <p>No tasks yet. Add one above to get started!</p>
          </div>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onUpdateDetails={updateDetails}
              />
            ))}
          </ul>
        )}
        {showClearModal && (
          <ConfirmModal
            message="Are you sure you want to clear all tasks? This cannot be undone."
            onConfirm={clearAll}
            onCancel={() => setShowClearModal(false)}
            confirmLabel="Clear All"
          />
        )}
        {showClearCheckedModal && (
          <ConfirmModal
            message={`Delete ${completedCount} completed task${completedCount !== 1 ? 's' : ''}? This cannot be undone.`}
            onConfirm={clearChecked}
            onCancel={() => setShowClearCheckedModal(false)}
            confirmLabel="Clear Checked"
          />
        )}
      </div>
    </div>
  );
}
