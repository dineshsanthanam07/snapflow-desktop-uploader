function DashboardPage() {
  const selectedEventRaw =
    localStorage.getItem("snapflow_selected_event");

  const selectedEvent =
    selectedEventRaw ? JSON.parse(selectedEventRaw) : null;

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>

      <p className="page-subtitle">
        Real-time desktop upload control center
      </p>

      <div className="stat-grid">
        <div className="glass-card stat-card">
          <p className="stat-label">Selected Event</p>
          <h2 className="stat-value">
            {selectedEvent ? selectedEvent.name : "None"}
          </h2>
        </div>

        <div className="glass-card stat-card">
          <p className="stat-label">Uploaded</p>
          <h2 className="stat-value">0</h2>
        </div>

        <div className="glass-card stat-card">
          <p className="stat-label">Pending</p>
          <h2 className="stat-value">0</h2>
        </div>
      </div>

      <div className="glass-card dashboard-hero">
        <div>
          <p className="eyebrow-small">Uploader Status</p>

          <h2>
            {selectedEvent
              ? "Ready for folder selection"
              : "Select an event to begin"}
          </h2>

          <p>
            {selectedEvent
              ? "Choose a camera folder and SnapFlow will watch for new photos automatically."
              : "Go to My Events and select an assigned event before starting upload."}
          </p>
        </div>

        <div className="pulse-orb">●</div>
      </div>
    </div>
  );
}

export default DashboardPage;