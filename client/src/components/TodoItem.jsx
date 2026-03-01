import { useState, useRef, useEffect } from 'react';
import moment from 'moment-timezone';

const EST = 'America/New_York';

export default function TodoItem({ todo, onToggle, onDelete, onUpdateDetails }) {
  const [expanded, setExpanded] = useState(false);
  const [details, setDetails] = useState(todo.details || '');
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef(null);

  // Keep local state in sync if parent refreshes
  useEffect(() => {
    setDetails(todo.details || '');
  }, [todo.details]);

  const formattedDate = todo.created_at
    ? moment.utc(todo.created_at).tz(EST).calendar(null, {
        sameDay: '[Today at] h:mm A [EST]',
        lastDay: '[Yesterday at] h:mm A [EST]',
        lastWeek: 'dddd [at] h:mm A [EST]',
        sameElse: 'MMM D, YYYY [at] h:mm A [EST]',
      })
    : '';

  const handleToggleDetails = () => {
    setExpanded((prev) => !prev);
  };

  const handleSaveDetails = async () => {
    if (details === (todo.details || '')) return;
    setSaving(true);
    await onUpdateDetails(todo.id, details);
    setSaving(false);
  };

  const handleKeyDown = (e) => {
    // Save on Ctrl/Cmd + Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSaveDetails();
    }
  };

  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <div className="todo-main-row">
        <label className="todo-label">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => onToggle(todo.id)}
            className="todo-checkbox"
          />
          <div className="todo-content">
            <span className="todo-text">{todo.title}</span>
            {formattedDate && <span className="todo-date">{formattedDate}</span>}
          </div>
        </label>
        <div className="todo-actions">
          <button
            className={`btn-details-toggle ${expanded ? 'expanded' : ''} ${todo.details ? 'has-details' : ''}`}
            onClick={handleToggleDetails}
            title={expanded ? 'Hide details' : 'Add/view details'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>
          <button
            className="btn-delete"
            onClick={() => onDelete(todo.id)}
            title="Delete task"
          >
            &times;
          </button>
        </div>
      </div>

      {expanded && (
        <div className="todo-details-section">
          <textarea
            ref={textareaRef}
            className="todo-details-input"
            placeholder="Add details or notes..."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            onBlur={handleSaveDetails}
            onKeyDown={handleKeyDown}
            rows={3}
          />
          {saving && <span className="details-saving">Saving...</span>}
          {!saving && details !== (todo.details || '') && (
            <span className="details-hint">Ctrl+Enter to save</span>
          )}
        </div>
      )}
    </li>
  );
}
