import moment from 'moment-timezone';

const EST = 'America/New_York';

export default function Sidebar({ todos }) {
  const now = moment().tz(EST);
  const startOfYesterday = now.clone().subtract(1, 'day').startOf('day');
  const endOfYesterday = now.clone().subtract(1, 'day').endOf('day');
  const startOfToday = now.clone().startOf('day');
  const endOfToday = now.clone().endOf('day');
  const startOfTomorrow = now.clone().add(1, 'day').startOf('day');
  const endOfTomorrow = now.clone().add(1, 'day').endOf('day');

  const yesterdayTasks = todos.filter((t) => {
    const d = moment.utc(t.created_at).tz(EST);
    return d.isBetween(startOfYesterday, endOfYesterday, null, '[]');
  });

  const todayTasks = todos.filter((t) => {
    const d = moment.utc(t.created_at).tz(EST);
    return d.isBetween(startOfToday, endOfToday, null, '[]');
  });

  const tomorrowTasks = todos.filter((t) => {
    const d = moment.utc(t.created_at).tz(EST);
    return d.isBetween(startOfTomorrow, endOfTomorrow, null, '[]');
  });

  const sections = [
    {
      label: 'Yesterday',
      date: startOfYesterday.format('ddd, MMM D'),
      tasks: yesterdayTasks,
    },
    {
      label: 'Today',
      date: startOfToday.format('ddd, MMM D'),
      tasks: todayTasks,
      active: true,
    },
    {
      label: 'Tomorrow',
      date: startOfTomorrow.format('ddd, MMM D'),
      tasks: tomorrowTasks,
    },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h3>Timeline</h3>
      </div>

      {sections.map((section) => {
        const completedCount = section.tasks.filter((t) => t.completed).length;
        const totalCount = section.tasks.length;

        return (
          <div
            key={section.label}
            className={`sidebar-section ${section.active ? 'active' : ''}`}
          >
            <div className="sidebar-section-header">
              <span className="sidebar-label">{section.label}</span>
              <span className="sidebar-date">{section.date}</span>
            </div>

            {totalCount === 0 ? (
              <p className="sidebar-empty">No tasks</p>
            ) : (
              <>
                <div className="sidebar-progress">
                  <div className="sidebar-progress-bar">
                    <div
                      className="sidebar-progress-fill"
                      style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="sidebar-progress-text">
                    {completedCount}/{totalCount}
                  </span>
                </div>

                <ul className="sidebar-tasks">
                  {section.tasks.map((task) => (
                    <li
                      key={task.id}
                      className={`sidebar-task ${task.completed ? 'completed' : ''}`}
                    >
                      <span className="sidebar-task-dot" />
                      <span className="sidebar-task-title">{task.title}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        );
      })}
    </aside>
  );
}
