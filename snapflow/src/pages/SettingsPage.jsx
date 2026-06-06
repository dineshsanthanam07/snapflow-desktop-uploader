function SettingsPage({ onLogout }) {
  return (
    <div>
      <h1 className="page-title">Settings</h1>

      <p className="page-subtitle">
        Desktop uploader configuration
      </p>

      <div
        className="glass-card stat-card"
        style={{ marginTop: 30 }}
      >
        <p className="stat-label">Backend URL</p>

        <input
          value="https://get-your-pic.duckdns.org/api"
          readOnly
          className="input"
          style={{ marginTop: 15 }}
        />
      </div>

      <div
        className="glass-card stat-card"
        style={{ marginTop: 25 }}
      >
        <p className="stat-label">Session</p>

        <h2 className="stat-value">Logged In</h2>

        <button
          className="primary-btn"
          style={{
            marginTop: 25,
            width: 220,
            background: "linear-gradient(135deg, #ef4444, #b91c1c)",
            color: "white",
          }}
          onClick={onLogout}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default SettingsPage;