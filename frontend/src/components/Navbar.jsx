import { Link, useLocation } from "react-router-dom";
import BrandLogo from "./BrandLogo";

export default function Navbar() {
  const location = useLocation();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/login" className="brand">
          <BrandLogo />
        </Link>

        <nav className="nav-actions" aria-label="Authentication">
          {location.pathname === "/register" ? (
            <Link to="/login" className="nav-link">
              Sign in
            </Link>
          ) : (
            <Link to="/register" className="btn btn-primary btn-sm">
              Create account
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
