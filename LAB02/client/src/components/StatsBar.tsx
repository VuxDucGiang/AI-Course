interface RequestStats {
  total: number;
  open: number;
  in_progress: number;
  resolved: number;
}

interface StatsBarProps {
  stats: RequestStats | null;
}

export function StatsBar({ stats }: StatsBarProps) {
  if (!stats) return null;

  return (
    <section className="stats-bar" aria-label="Request summary">
      <div className="stat-card">
        <span className="stat-value">{stats.total}</span>
        <span className="stat-label">Total</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{stats.open}</span>
        <span className="stat-label">Open</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{stats.in_progress}</span>
        <span className="stat-label">In Progress</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{stats.resolved}</span>
        <span className="stat-label">Resolved</span>
      </div>
    </section>
  );
}
