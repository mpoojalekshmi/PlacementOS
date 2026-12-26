import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  Code2,
  Calculator,
  CalendarDays,
  Building2,
  UserRound,
  LogOut,
  GraduationCap,
  X,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

const navigationItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Applications",
    path: "/dashboard/applications",
    icon: BriefcaseBusiness,
  },
  {
    label: "DSA Tracker",
    path: "/dashboard/dsa",
    icon: Code2,
  },
  {
    label: "Aptitude",
    path: "/dashboard/aptitude",
    icon: Calculator,
  },
  {
    label: "Planner",
    path: "/dashboard/planner",
    icon: CalendarDays,
  },
  {
    label: "Companies",
    path: "/dashboard/companies",
    icon: Building2,
  },
  {
    label: "Profile",
    path: "/dashboard/profile",
    icon: UserRound,
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose();
    navigate("/login", { replace: true });
  };

  return (
    <aside
      className={`pos-sidebar ${isOpen ? "pos-sidebar-open" : ""}`}
    >
      <div className="pos-sidebar-brand">

        <div className="pos-brand-icon">
          <GraduationCap size={24} />
        </div>

        <div>
          <h2>PlacementOS</h2>
          <p>Career Workspace</p>
        </div>

        <button
          type="button"
          className="pos-sidebar-close"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <X size={22} />
        </button>

      </div>

      <div className="pos-sidebar-label">
        WORKSPACE
      </div>

      <nav
        className="pos-sidebar-nav"
        aria-label="Dashboard navigation"
      >
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `pos-sidebar-link ${
                  isActive ? "pos-sidebar-link-active" : ""
                }`
              }
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="pos-sidebar-footer">

        <button
          type="button"
          className="pos-logout-button"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>

        <p>PlacementOS v1.0</p>

      </div>
    </aside>
  );
}