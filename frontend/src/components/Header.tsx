import { useEffect, useState } from "react";
import { Bell, Search, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import authService from "../services/authService";
import userService from "../services/userService";
import type { User } from "../types/user";

export default function Header() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      try {
        const response = await userService.getCurrentUser();

        if (!cancelled) {
          setUser(response.data);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
        }
      }
    }

    void loadUser();

    return () => {
      cancelled = true;
    };
  }, []);

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("")
    : "U";

  const handleLogout = () => {
    authService.logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="top-header">
      <div className="breadcrumb">
        <span>Workspace</span>
        <span>/</span>
        <strong>Dashboard</strong>
      </div>

      <div className="header-actions">
        <button className="icon-button" aria-label="Search">
          <Search size={19} />
        </button>

        <button
          className="icon-button"
          aria-label="Notifications"
          onClick={() => navigate("/notifications")}
        >
          <Bell size={19} />
        </button>

        <div className="header-user">
          <div className="header-avatar">{initials}</div>

          <div className="header-user-info">
            <span className="header-user-name">
              {user?.name || "Loading user..."}
            </span>
            <span className="header-user-email">
              {user?.email || ""}
            </span>
          </div>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
          title="Logout"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}