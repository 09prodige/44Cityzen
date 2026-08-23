import React, { useState, useEffect, useRef } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { Compass, MessageSquare, User, LogOut, CalendarDays, ChevronDown, Search, Sparkles } from "lucide-react";
import { useProgramme } from "../context/ProgrammeContext";

export default function Layout({ user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { programme } = useProgramme();
  const todoCount = programme.filter(e => !e.done).length;
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  // Fermer le dropdown si clic en dehors
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const navItems = [
    { path: "/", label: "Découverte", icon: <Compass size={20} /> },
    { path: "/search", label: "Recherche", icon: <Search size={20} /> },
    { path: "/chat", label: "Cityzy IA", icon: <MessageSquare size={20} /> },
    { path: "/programme", label: "Mon Programme", icon: <CalendarDays size={20} />, badge: todoCount },
    { path: "/profile", label: "Mon Profil", icon: <User size={20} /> },
  ];

  const handleLogout = () => {
    setShowMenu(false);
    onLogout();
  };

  return (
    <div className="layout-container">
      {/* Navbar Supérieure Glassmorphic */}
      <nav className="glass-nav" style={{ padding: "14px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", zIndex: 100 }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: "12px", textDecoration: "none" }}>
          <img src="/logo (2).png" alt="44Cityzen" style={{ height: "40px", width: "auto", objectFit: "contain" }} />
          <span className="desktop-only" style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--mint)", backgroundColor: "var(--mint-light)", padding: "3px 10px", borderRadius: "100px", border: "1px solid rgba(0,138,59,0.2)" }}>
            Loire-Atlantique
          </span>
        </Link>

        <div>
          {user ? (
            <div style={{ position: "relative" }} ref={menuRef}>
              {/* Avatar cliquable avec statut */}
              <button
                onClick={() => setShowMenu(prev => !prev)}
                style={{
                  display: "flex", alignItems: "center", gap: "10px",
                  background: "#FFFFFF", border: "1px solid var(--border-light)",
                  borderRadius: "100px", padding: "5px 14px 5px 6px",
                  cursor: "pointer", transition: "all 0.2s",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <div style={{
                  width: "36px", height: "36px", borderRadius: "50%",
                  background: "var(--mint-gradient)", display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#FFFFFF", fontWeight: "bold", fontSize: user.avatar ? "1.2rem" : "1rem",
                  boxShadow: "0 2px 6px rgba(0,138,59,0.3)"
                }}>
                  {user.avatar || user.nom?.charAt(0) || "U"}
                </div>
                <span className="desktop-only" style={{ color: "var(--text-main)", fontSize: "0.92rem", fontWeight: 600 }}>{user.nom}</span>
                <ChevronDown size={16} color="var(--text-muted)" style={{ transition: "transform 0.2s", transform: showMenu ? "rotate(180deg)" : "rotate(0deg)" }} />
              </button>

              {/* Dropdown Menu */}
              {showMenu && (
                <div style={{
                  position: "absolute", top: "calc(100% + 10px)", right: 0,
                  backgroundColor: "#FFFFFF", borderRadius: "20px",
                  border: "1px solid var(--border-light)", minWidth: "230px",
                  boxShadow: "var(--shadow-lg)", animation: "modalFadeIn 0.2s ease",
                  overflow: "hidden", zIndex: 1000
                }}>
                  {/* User Header */}
                  <div style={{ padding: "16px 18px", borderBottom: "1px solid var(--border-light)", background: "var(--bg-surface-subtle)" }}>
                    <p style={{ margin: 0, fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700 }}>Connecté en tant que</p>
                    <p style={{ margin: "3px 0 0 0", fontSize: "0.95rem", color: "var(--text-main)", fontWeight: 700 }}>{user.nom}</p>
                    <p style={{ margin: "1px 0 0 0", fontSize: "0.8rem", color: "var(--text-muted)" }}>{user.email}</p>
                  </div>
                  
                  {/* Liens */}
                  <div style={{ padding: "8px 0" }}>
                    {[
                      { path: "/profile", label: "Mon Profil & Préférences", icon: "👤" },
                      { path: "/programme", label: "Mon Programme", icon: "📅", badge: todoCount },
                    ].map(item => (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setShowMenu(false)}
                        style={{
                          display: "flex", alignItems: "center", gap: "12px",
                          padding: "10px 18px", textDecoration: "none",
                          color: "var(--text-main)", fontSize: "0.9rem", fontWeight: 500,
                          transition: "background 0.15s",
                        }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = "var(--bg-surface-subtle)"}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}
                      >
                        <span style={{ fontSize: "1.1rem" }}>{item.icon}</span>
                        <span style={{ flex: 1 }}>{item.label}</span>
                        {item.badge > 0 && (
                          <span style={{ minWidth: "20px", height: "20px", padding: "0 6px", borderRadius: "100px", backgroundColor: "var(--mint)", color: "#FFFFFF", fontSize: "0.72rem", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>

                  <div style={{ borderTop: "1px solid var(--border-light)", padding: "4px 0" }}>
                    <button
                      onClick={handleLogout}
                      style={{
                        width: "100%", display: "flex", alignItems: "center", gap: "10px",
                        padding: "10px 18px", background: "transparent", border: "none",
                        color: "#DC2626", fontSize: "0.9rem", fontWeight: 600, cursor: "pointer",
                        transition: "background 0.15s", textAlign: "left",
                      }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = "#FEF2F2"}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}
                    >
                      <LogOut size={16} />
                      <span>Déconnexion</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-primary" style={{ padding: "8px 20px", fontSize: "0.88rem" }}>
              Connexion
            </Link>
          )}
        </div>
      </nav>

      <div className="layout-main-wrapper">
        {/* Sidebar (Desktop uniquement) */}
        <aside className="layout-sidebar">
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: "flex", alignItems: "center", gap: "14px", padding: "12px 18px",
                    borderRadius: "var(--radius-lg)", textDecoration: "none",
                    background: isActive ? "var(--mint-light)" : "transparent",
                    color: isActive ? "var(--mint)" : "var(--text-secondary)",
                    fontWeight: isActive ? 700 : 500,
                    transition: "all 0.2s ease",
                    border: isActive ? "1px solid rgba(0,138,59,0.2)" : "1px solid transparent",
                  }}
                >
                  <span style={{ color: isActive ? "var(--mint)" : "var(--text-muted)" }}>{item.icon}</span>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {item.badge > 0 && (
                    <span style={{ minWidth: "20px", height: "20px", padding: "0 6px", borderRadius: "100px", background: isActive ? "var(--mint)" : "var(--bg-surface-subtle)", color: isActive ? "#FFFFFF" : "var(--text-muted)", fontSize: "0.72rem", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "8px", padding: "16px", background: "var(--bg-surface-subtle)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--mint)", fontWeight: 700, fontSize: "0.85rem" }}>
              <Sparkles size={16} /> IA Explicable
            </div>
            <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", margin: 0, lineHeight: 1.4 }}>
              Recommandations propulsées par apprentissage supervisé Ridge & NLP.
            </p>
            <div style={{ display: "flex", gap: "10px", marginTop: "4px", fontSize: "0.75rem" }}>
              <Link to="/about" style={{ color: "var(--text-muted)", textDecoration: "none" }}>À propos</Link>
              <span>·</span>
              <Link to="/contact" style={{ color: "var(--text-muted)", textDecoration: "none" }}>Contact</Link>
              <span>·</span>
              <Link to="/privacy" style={{ color: "var(--text-muted)", textDecoration: "none" }}>RGPD</Link>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="layout-main-content">
          <Outlet />
        </main>
      </div>

      {/* Bottom Navigation (Mobile uniquement) */}
      <nav className="mobile-bottom-nav">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-tab-item ${isActive ? "active" : ""}`}
            >
              <div>{item.icon}</div>
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span style={{
                  position: "absolute", top: "4px", right: "12px",
                  minWidth: "16px", height: "16px", padding: "0 4px", borderRadius: "10px",
                  background: "var(--mint)", color: "#FFFFFF", fontSize: "0.62rem",
                  fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center"
                }}>
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
