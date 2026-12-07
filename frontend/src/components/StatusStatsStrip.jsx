export default function StatusStatsStrip({ counts }) {
  const safeCounts = counts || {
    total: 0,
    Open: 0,
    "In Progress": 0,
    Resolved: 0,
  };

  const items = [
    {
      label: "Total Tickets",
      value: safeCounts.total ?? 0,
      tone: "stat-tone-neutral",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      ),
    },
    {
      label: "Open",
      value: safeCounts.Open ?? 0,
      tone: "stat-tone-open",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ),
    },
    {
      label: "In Progress",
      value: safeCounts["In Progress"] ?? 0,
      tone: "stat-tone-progress",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15 14" />
        </svg>
      ),
    },
    {
      label: "Resolved",
      value: safeCounts.Resolved ?? 0,
      tone: "stat-tone-resolved",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      ),
    },
  ];

  return (
    <section className="stats-grid" aria-label="Ticket counts by status">
      {items.map((item) => (
        <div key={item.label} className="stat-card">
          <div className="stat-card-top">
            <span className="stat-label">{item.label}</span>
            <span className={`stat-icon ${item.tone}`}>{item.icon}</span>
          </div>
          <p className="stat-value">{item.value}</p>
        </div>
      ))}
    </section>
  );
}
