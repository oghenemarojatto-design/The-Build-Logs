import { NavLink } from "react-router-dom";
import "./DashboardSidebar.css";

const navigation = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: "▦",
  },
  {
    name: "Profile",
    path: "/profile",
    icon: "♙",
  },
  {
    name: "My Posts",
    path: "/my-posts",
    icon: "▤",
  },
  {
    name: "Bookmarks",
    path: "/bookmarks",
    icon: "♡",
  },
  {
    name: "Notifications",
    path: "/notifications",
    icon: "♧",
  },
  {
    name: "Settings",
    path: "/settings",
    icon: "⚙",
  },
];

export default function DashboardSidebar() {
  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">B</div>
        <h2>The Build Logs</h2>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-heading">WORKSPACE</span>

        <nav className="sidebar-navigation">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-footer-logo">B</div>
        <div>
          <strong>The Build Logs</strong>
          <span>Your creative workspace</span>
        </div>
      </div>
    </aside>
  );
}