
import { Bell, Search, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import authService from "../services/authService";

export default function Header() {
  const navigate = useNavigate();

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

        <div className="header-avatar">U</div>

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
