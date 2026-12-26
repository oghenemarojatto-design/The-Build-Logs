import { useEffect, useState } from "react";
import DashboardLayout from "../components/Dashboard/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import "./SettingsPage.css";

type Theme = "light" | "dark";

export default function SettingsPage() {
  const { user } = useAuth();

  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem("theme");
    return savedTheme === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const fullName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.username ||
    "Not available";

  return (
    <DashboardLayout title="Settings">
      <div className="settings-page">
        <h1>Settings</h1>

        <div className="setting-card">
          <h3>Account Information</h3>

          <label>Name</label>
          <input type="text" value={fullName} readOnly />

          <label>Username</label>
          <input
            type="text"
            value={user?.username || ""}
            readOnly
          />

          <label>Email</label>
          <input
            type="email"
            value={user?.email || ""}
            readOnly
          />
        </div>

        <div className="setting-card">
          <h3>Appearance</h3>
          <p>Choose how The Build Logs looks on your device.</p>

          <div className="theme-options">
            <button
              className={theme === "light" ? "active" : ""}
              onClick={() => setTheme("light")}
            >
              🌞 Light Mode
            </button>

            <button
              className={theme === "dark" ? "active" : ""}
              onClick={() => setTheme("dark")}
            >
              🌙 Dark Mode
            </button>
          </div>

          <p className="theme-status">
            Current theme: {theme === "dark" ? "Dark" : "Light"}
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}