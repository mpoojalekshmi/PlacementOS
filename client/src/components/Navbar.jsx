import { Menu, ChevronDown } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/dashboard/applications": "Applications",
  "/dashboard/dsa": "DSA Tracker",
  "/dashboard/aptitude": "Aptitude",
  "/dashboard/planner": "Planner",
  "/dashboard/companies": "Companies",
  "/dashboard/profile": "Profile",
};

export default function Navbar({ onMenuClick }) {
  const { user } = useAuth();
  const location = useLocation();

  const pageTitle =
    pageTitles[location.pathname] || "PlacementOS";

  const userName = user?.name || "Student";

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <header className="pos-navbar">
      <div className="pos-navbar-left">

        <button
          type="button"
          className="pos-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={24} />
        </button>

        <div>
          <h1>{pageTitle}</h1>
          <p>Your placement preparation workspace</p>
        </div>

      </div>

      <div className="pos-navbar-right">
        <Link
          to="/dashboard/profile"
          className="pos-navbar-profile"
        >
          <div className="pos-avatar">
            {initials}
          </div>

          <div className="pos-profile-details">
            <strong>{userName}</strong>
            <span>Student</span>
          </div>

          <ChevronDown size={16} />
        </Link>
      </div>
    </header>
  );
}