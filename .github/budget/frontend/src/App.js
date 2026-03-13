import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  NavLink,
} from "react-router-dom";
import Dashboard from "./Dashboard";
import Transactions from "./Transactions";
import "./App.css";

function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <Router>
      <div className="app">
        {/* Modern Header */}
        <header className="app-header">
          <div className="header-container">
            <div className="header-brand">
              <div className="brand-icon">💰</div>
              <h1 className="brand-name">Budget</h1>
            </div>

            {/* Desktop Navigation */}
            <nav className="nav-desktop">
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                <span className="nav-icon">📊</span>
                Dashboard
              </NavLink>
              <NavLink
                to="/transactions"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                <span className="nav-icon">💳</span>
                Transactions
              </NavLink>
            </nav>

            {/* Mobile Menu Button */}
            <button
              className={`hamburger-menu ${mobileMenuOpen ? "open" : ""}`}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <nav className="nav-mobile">
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="nav-icon">📊</span>
                Dashboard
              </NavLink>
              <NavLink
                to="/transactions"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="nav-icon">💳</span>
                Transactions
              </NavLink>
            </nav>
          )}
        </header>

        {/* Main Content */}
        <main className="app-main">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
