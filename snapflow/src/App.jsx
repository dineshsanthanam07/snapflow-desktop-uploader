import { useState } from "react";

import Sidebar from "./components/Sidebar";
import DashboardPage from "./pages/DashboardPage";
import EventsPage from "./pages/EventsPage";
import UploaderPage from "./pages/UploaderPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import LoginPage from "./pages/LoginPage";

import "./App.css";

function App() {
  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("snapflow_token")
  );
const [activePage,
setActivePage] =
useState(() => {

  if (
    localStorage.getItem(
      "snapflow_selected_event"
    )
  ) {
    return "uploader";
  }

  return "dashboard";

});
  const logout = () => {
    localStorage.removeItem("snapflow_token");
    localStorage.removeItem("snapflow_user");
    localStorage.removeItem("snapflow_selected_event");
    setLoggedIn(false);
  };

  if (!loggedIn) {
    return <LoginPage onLogin={() => setLoggedIn(true)} />;
  }

  const pages = {
    dashboard: <DashboardPage />,
    events: <EventsPage />,
    uploader: <UploaderPage />,
    profile: <ProfilePage />,
    settings: <SettingsPage onLogout={logout} />,
  };

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <main className="main-content">{pages[activePage]}</main>
    </div>
  );
}

export default App;