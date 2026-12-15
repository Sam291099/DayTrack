import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  FolderKanban,
  Target,
  BarChart3,
  Bell,
  Clock,
  Settings,
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Activities", path: "/activities", icon: CheckSquare },
  { label: "Categories", path: "/categories", icon: FolderKanban },
  { label: "Time Tracking", path: "/time-tracking", icon: Clock },
  { label: "Goals", path: "/goals", icon: Target },
  { label: "Reports", path: "/reports", icon: BarChart3 },
  { label: "Notifications", path: "/notifications", icon: Bell },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">D</div>
        <span>DayTrack</span>
      </div>

      <p className="menu-heading">WORKSPACE</p>

      <nav className="sidebar-nav">
        {menuItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/settings" className="nav-item">
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

        <div className="sidebar-profile">
          <div className="avatar">U</div>
          <div>
            <strong>DayTrack User</strong>
            <small>Personal Workspace</small>
          </div>
        </div>
      </div>
    </aside>
  );
}