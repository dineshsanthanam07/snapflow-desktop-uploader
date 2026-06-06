function Sidebar({ activePage, setActivePage }) {
  const items = [
    { id: "dashboard", icon: "⌘", label: "Dashboard" },
    { id: "events", icon: "📅", label: "My Events" },
    { id: "uploader", icon: "⬆", label: "Uploader" },
    { id: "profile", icon: "👤", label: "Profile" },
    { id: "settings", icon: "⚙", label: "Settings" },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">S</div>
        <div>
          <h2>SnapFlow</h2>
          <p>Desktop Uploader</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setActivePage(item.id)}
            className={
              activePage === item.id
                ? "nav-item nav-item-active"
                : "nav-item"
            }
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p>System</p>
        <strong>● Online</strong>
      </div>
    </aside>
  );
}

export default Sidebar;