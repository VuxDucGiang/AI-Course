import { FormEvent, useEffect, useState } from 'react';
import { COLUMNS, MAX_TITLE_LENGTH, Task, TaskStatus } from './types';
import { loadTasks, saveTasks } from './storage';
import './App.css';

export function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  function handleAddTask(e: FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError('Task title is required.');
      return;
    }

    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setError(`Task title must be at most ${MAX_TITLE_LENGTH} characters (currently ${trimmedTitle.length}).`);
      return;
    }

    const trimmedAssignee = assignee.trim();
    const newTask: Task = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmedTitle,
      assignee: trimmedAssignee || undefined,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'todo',
    };

    setTasks((prev) => [newTask, ...prev]);
    setTitle('');
    setAssignee('');
    setError(null);
  }

  function handleMove(id: string, nextStatus: TaskStatus) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, status: nextStatus } : task))
    );
  }

  function handleDelete(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Team Board</h1>
          <p className="subtitle">Track your team&apos;s tasks across To do, Doing, and Done.</p>
        </div>

        <form className="task-form" onSubmit={handleAddTask} noValidate>
          <div className="input-group">
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Task title (required, max 80 chars)"
              aria-label="Task title"
            />
            <span className={`char-count ${title.trim().length > MAX_TITLE_LENGTH ? 'over' : ''}`}>
              {title.trim().length}/{MAX_TITLE_LENGTH}
            </span>
          </div>

          <input
            type="text"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            placeholder="Assignee (optional)"
            aria-label="Assignee"
          />

          <button type="submit">Add Task</button>
        </form>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
      </header>

      <main className="board">
        {COLUMNS.map((col) => {
          const columnTasks = tasks.filter((t) => t.status === col.key);
          return (
            <section key={col.key} className="column" aria-label={col.label}>
              <div className="column-header">
                <h2>{col.label}</h2>
                <span className="badge">{columnTasks.length}</span>
              </div>

              <div className="task-list">
                {columnTasks.length === 0 ? (
                  <p className="empty-state">No tasks yet</p>
                ) : (
                  columnTasks.map((task) => (
                    <article key={task.id} className="task-card">
                      <h3 className="task-title">{task.title}</h3>
                      <div className="task-meta">
                        <span>{task.assignee ? `@${task.assignee}` : 'Unassigned'}</span>
                        <span>{task.createdAt}</span>
                      </div>
                      <div className="task-actions">
                        {COLUMNS.filter((target) => target.key !== task.status).map((target) => (
                          <button
                            key={target.key}
                            type="button"
                            className="btn-move"
                            onClick={() => handleMove(task.id, target.key)}
                          >
                            &rarr; {target.label}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="btn-delete"
                          onClick={() => handleDelete(task.id)}
                          aria-label={`Delete ${task.title}`}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}

export default App;
