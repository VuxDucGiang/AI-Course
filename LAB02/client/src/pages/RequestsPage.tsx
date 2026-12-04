import { useEffect, useState } from 'react';
import { RequestForm } from '../components/RequestForm';
import { StatsBar } from '../components/StatsBar';
import { MaintenanceRequest, RequestFormValues, RequestStatus } from '../types';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

type FilterStatus = 'all' | RequestStatus;

const STATUS_LABELS: Record<RequestStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};

export function RequestsPage() {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [stats, setStats] = useState<{ total: number; open: number; in_progress: number; resolved: number } | null>(null);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editing, setEditing] = useState<MaintenanceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchStats() {
    const res = await fetch(`${API_BASE}/api/requests/stats`);
    if (res.ok) {
      setStats(await res.json());
    }
  }

  async function fetchRequests() {
    try {
      setError(null);
      const res = await fetch(`${API_BASE}/api/requests`);
      if (!res.ok) throw new Error('Failed to load requests');
      const data: MaintenanceRequest[] = await res.json();
      setRequests(data);
      await fetchStats();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchRequests();
  }, []);

  async function handleFormSubmit(values: RequestFormValues) {
    if (editing) {
      const res = await fetch(`${API_BASE}/api/requests/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to update request');

      setRequests((prev) => prev.map((item) => (item.id === editing.id ? data : item)));
      setEditing(null);
      await fetchStats();
    } else {
      const res = await fetch(`${API_BASE}/api/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to create request');

      setRequests((prev) => [data, ...prev]);
      await fetchStats();
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`${API_BASE}/api/requests/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? 'Failed to delete request');
      return;
    }
    setRequests((prev) => prev.filter((item) => item.id !== id));
    if (editing?.id === id) setEditing(null);
    await fetchStats();
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleRequests = requests.filter((r) => {
    const matchesStatus = filter === 'all' || r.status === filter;
    const matchesSearch =
      !normalizedQuery ||
      r.title.toLowerCase().includes(normalizedQuery) ||
      r.room.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="container">
      <header className="page-header">
        <h1>DormFix</h1>
        <p>Dormitory maintenance requests &amp; repair tracker</p>
      </header>

      <StatsBar stats={stats} />

      <RequestForm
        editingRequest={editing}
        onSubmit={handleFormSubmit}
        onCancelEdit={() => setEditing(null)}
      />

      <section className="list-section">
        <div className="list-toolbar">
          <h2>Requests ({visibleRequests.length})</h2>
          <div className="toolbar-controls">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title or room..."
              aria-label="Search requests"
            />
            <label className="filter-label">
              Status:
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as FilterStatus)}
              >
                <option value="all">All</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </label>
          </div>
        </div>

        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p className="muted">Loading requests...</p>
        ) : requests.length === 0 ? (
          <p className="muted">No maintenance requests yet.</p>
        ) : visibleRequests.length === 0 ? (
          <p className="muted">No matching requests.</p>
        ) : (
          <div className="request-list">
            {visibleRequests.map((item) => (
              <article key={item.id} className="card request-card">
                <div className="request-top">
                  <div>
                    <span className="room-tag">Room {item.room}</span>
                    <h3>{item.title}</h3>
                  </div>
                  <span className={`status-badge status-${item.status}`}>
                    {STATUS_LABELS[item.status]}
                  </span>
                </div>

                {item.description && <p className="request-desc">{item.description}</p>}

                <div className="request-footer">
                  <span className="muted">
                    Created {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setEditing(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={() => void handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
