import React, { useState } from "react";
import { CalendarDays, Trash2, CheckCircle2, Circle, ExternalLink, MapPin, StickyNote, Filter, Sparkles } from "lucide-react";
import { useProgramme } from "../context/ProgrammeContext";
import { getImageUrl } from "../utils/helpers";

// --- Helpers Export Calendrier ---
function toCalDate(isoString, addHour = false) {
  if (!isoString) return null;
  const d = new Date(isoString);
  if (addHour) d.setHours(d.getHours() + 1);
  return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

function buildGoogleCalendarUrl(entry) {
  const start = toCalDate(entry.date_visite);
  const end = toCalDate(entry.date_visite, true);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: entry.nom,
    details: [entry.description, entry.note].filter(Boolean).join("\n"),
    location: entry.adresse || entry.ville,
  });
  if (start && end) params.set("dates", `${start}/${end}`);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function buildOutlookUrl(entry) {
  const params = new URLSearchParams({
    subject: entry.nom,
    body: [entry.description, entry.note].filter(Boolean).join("\n"),
    location: entry.adresse || entry.ville,
  });
  if (entry.date_visite) {
    params.set("startdt", entry.date_visite);
    const end = new Date(entry.date_visite);
    end.setHours(end.getHours() + 1);
    params.set("enddt", end.toISOString());
  }
  return `https://outlook.office.com/calendar/deeplink/compose?${params.toString()}`;
}

const TYPE_COLORS = {
  RESTAURANT: "#D97706",
  EVENEMENT: "#7C3AED",
  CULTURE: "#2563EB",
  HOTEL: "#DB2777",
  LOISIR: "#008A3B",
};

const ALL_TYPES = ["Tous", "RESTAURANT", "EVENEMENT", "CULTURE", "HOTEL", "LOISIR"];

function formatDate(isoString) {
  if (!isoString) return null;
  const d = new Date(isoString);
  return d.toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}

// --- Composant Carte Programme ---
function ProgrammeCard({ entry, onToggle, onRemove }) {
  const color = TYPE_COLORS[entry.type_offre] || "var(--mint)";

  return (
    <div
      className="hover-card"
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: "var(--radius-xl)",
        border: "1px solid var(--border-light)",
        boxShadow: "var(--shadow-sm)",
        overflow: "hidden",
        opacity: entry.done ? 0.65 : 1,
        transition: "all 0.25s ease",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", minHeight: "130px" }}>
        {/* Image Vignette */}
        <div style={{
          width: "120px", minHeight: "120px", flexShrink: 0,
          backgroundImage: `url(${getImageUrl(entry)})`,
          backgroundSize: "cover", backgroundPosition: "center",
          position: "relative"
        }}>
          {entry.done && (
            <div style={{ position: "absolute", inset: 0, background: "rgba(0, 138, 59, 0.4)", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFFFFF", fontWeight: 800, fontSize: "1.5rem" }}>
              ✓
            </div>
          )}
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: "16px 20px", display: "flex", flexDirection: "column", gap: "10px", minWidth: "240px" }}>
          
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px", flexWrap: "wrap" }}>
                <span style={{
                  padding: "3px 10px", borderRadius: "100px", fontSize: "0.72rem", fontWeight: 800,
                  backgroundColor: `${color}15`, color: color, border: `1px solid ${color}30`,
                  textTransform: "uppercase"
                }}>
                  {entry.type_offre}
                </span>
                {entry.done && (
                  <span style={{ fontSize: "0.75rem", color: "var(--mint)", fontWeight: 700 }}>✓ Visité</span>
                )}
              </div>
              <h3 style={{
                margin: 0, fontSize: "1.1rem", color: "var(--text-main)", fontWeight: 800, lineHeight: 1.25,
                textDecoration: entry.done ? "line-through" : "none"
              }}>
                {entry.nom}
              </h3>
            </div>

            {/* Bouton Checkbox & Poubelle */}
            <div style={{ display: "flex", gap: "6px" }}>
              <button
                onClick={() => onToggle(entry.id)}
                title={entry.done ? "Marquer comme non fait" : "Marquer comme fait"}
                style={{
                  width: "34px", height: "34px", borderRadius: "50%",
                  border: entry.done ? "none" : "1px solid var(--border-medium)",
                  backgroundColor: entry.done ? "var(--mint)" : "#FFFFFF",
                  color: entry.done ? "#FFFFFF" : "var(--text-muted)",
                  boxShadow: "var(--shadow-xs)",
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.2s",
                }}
              >
                {entry.done ? <CheckCircle2 size={18} /> : <Circle size={18} />}
              </button>

              <button
                onClick={() => onRemove(entry.id)}
                title="Supprimer du programme"
                style={{
                  width: "34px", height: "34px", borderRadius: "50%",
                  border: "1px solid #FEE2E2",
                  backgroundColor: "#FFFFFF", color: "#DC2626",
                  boxShadow: "var(--shadow-xs)",
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = "#FEF2F2"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = "#FFFFFF"}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>

          {/* Date & Adresse */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", fontSize: "0.85rem" }}>
            {entry.date_visite && (
              <div style={{ display: "flex", alignItems: "center", gap: "5px", color: "var(--mint)", fontWeight: 600 }}>
                <CalendarDays size={14} />
                {formatDate(entry.date_visite)}
              </div>
            )}
            {(entry.adresse || entry.ville) && (
              <div style={{ display: "flex", alignItems: "center", gap: "5px", color: "var(--text-muted)" }}>
                <MapPin size={14} color="var(--mint)" />
                {entry.adresse || entry.ville}
              </div>
            )}
          </div>

          {/* Note utilisateur */}
          {entry.note && (
            <div style={{
              display: "flex", alignItems: "flex-start", gap: "8px",
              padding: "10px 14px", borderRadius: "var(--radius-md)",
              backgroundColor: "var(--bg-surface-subtle)", color: "var(--text-secondary)", fontSize: "0.85rem",
              border: "1px solid var(--border-light)"
            }}>
              <StickyNote size={14} style={{ flexShrink: 0, marginTop: "2px", color: "var(--mint)" }} />
              <span>{entry.note}</span>
            </div>
          )}

          {/* Export calendrier buttons */}
          <div style={{ display: "flex", gap: "8px", marginTop: "4px", flexWrap: "wrap", alignItems: "center" }}>
            <a
              href={buildGoogleCalendarUrl(entry)}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex", alignItems: "center", gap: "6px",
                padding: "6px 14px", borderRadius: "100px", fontSize: "0.78rem", fontWeight: 700,
                backgroundColor: "#FFFFFF", color: "#1A73E8",
                border: "1px solid #D2E3FC", textDecoration: "none", transition: "all 0.2s", boxShadow: "var(--shadow-xs)"
              }}
            >
              <ExternalLink size={12} /> Google Calendar
            </a>
            <a
              href={buildOutlookUrl(entry)}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex", alignItems: "center", gap: "6px",
                padding: "6px 14px", borderRadius: "100px", fontSize: "0.78rem", fontWeight: 700,
                backgroundColor: "#FFFFFF", color: "#0078D4",
                border: "1px solid #C7E0F4", textDecoration: "none", transition: "all 0.2s", boxShadow: "var(--shadow-xs)"
              }}
            >
              <ExternalLink size={12} /> Outlook
            </a>
          </div>

        </div>
      </div>
    </div>
  );
}

// --- Page principale ---
export default function MonProgramme() {
  const { programme, loading, removeFromProgramme, toggleDone } = useProgramme();
  const [filter, setFilter] = useState("Tous");

  const filtered = filter === "Tous" ? programme : programme.filter(e => e.type_offre === filter);
  const todo = filtered.filter(e => !e.done);
  const done = filtered.filter(e => e.done);

  if (loading) {
    return (
      <div style={{ maxWidth: "900px", margin: "0 auto", paddingBottom: "60px" }}>
        <div style={{ marginBottom: "28px" }}>
          <div className="shimmer" style={{ height: "36px", width: "240px", marginBottom: "8px" }} />
          <div className="shimmer" style={{ height: "18px", width: "180px" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {[1, 2, 3].map((n) => (
            <div key={n} className="shimmer" style={{ height: "130px", borderRadius: "var(--radius-xl)" }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", paddingBottom: "60px" }}>
      
      {/* Header */}
      <div style={{ marginBottom: "28px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 style={{ margin: "0 0 6px 0", fontSize: "1.85rem", fontWeight: 800, color: "var(--text-main)", display: "flex", alignItems: "center", gap: "10px" }}>
            <CalendarDays size={28} color="var(--mint)" /> Mon Programme de Sorties
          </h1>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.92rem" }}>
            {programme.length === 0
              ? "Votre carnet de route est vide pour le moment."
              : `${todo.length} activité${todo.length > 1 ? "s" : ""} à réaliser${done.length > 0 ? ` · ${done.length} effectuée${done.length > 1 ? "s" : ""}` : ""}`}
          </p>
        </div>

        {programme.length > 0 && (
          <div style={{ background: "var(--mint-light)", color: "var(--mint)", padding: "6px 14px", borderRadius: "var(--radius-full)", fontWeight: 700, fontSize: "0.85rem" }}>
            {todo.length} à faire
          </div>
        )}
      </div>

      {programme.length === 0 ? (
        /* État vide soigné */
        <div style={{
          textAlign: "center", padding: "70px 24px",
          backgroundColor: "#FFFFFF", borderRadius: "var(--radius-xl)",
          border: "1px dashed var(--border-medium)", boxShadow: "var(--shadow-sm)"
        }}>
          <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "var(--mint-light)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px auto", color: "var(--mint)" }}>
            <Sparkles size={32} />
          </div>
          <h3 style={{ margin: "0 0 8px 0", color: "var(--text-main)", fontSize: "1.25rem", fontWeight: 800 }}>
            Aucun lieu planifié pour l'instant
          </h3>
          <p style={{ margin: "0 auto 20px auto", color: "var(--text-muted)", fontSize: "0.92rem", maxWidth: "420px", lineHeight: 1.5 }}>
            Parcourez la <strong style={{ color: "var(--mint)" }}>Découverte</strong> ou discutez avec <strong style={{ color: "var(--mint)" }}>Cityzy IA</strong>. Cliquez sur <strong>"Ajouter à mon programme"</strong> pour organiser vos sorties !
          </p>
        </div>
      ) : (
        <>
          {/* Filtres par type */}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px", alignItems: "center" }}>
            <Filter size={15} color="var(--text-muted)" />
            {ALL_TYPES.map(t => {
              const isActive = filter === t;
              return (
                <button
                  key={t}
                  onClick={() => setFilter(t)}
                  style={{
                    padding: "6px 16px",
                    borderRadius: "var(--radius-full)",
                    fontSize: "0.82rem",
                    fontWeight: isActive ? 700 : 500,
                    cursor: "pointer",
                    transition: "all 0.2s",
                    background: isActive ? "var(--mint)" : "#FFFFFF",
                    color: isActive ? "#FFFFFF" : "var(--text-secondary)",
                    border: isActive ? "1px solid var(--mint)" : "1px solid var(--border-light)",
                    boxShadow: isActive ? "var(--shadow-mint)" : "var(--shadow-xs)",
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>

          {/* Liste À faire */}
          {todo.length > 0 && (
            <section style={{ marginBottom: "36px" }}>
              <h2 style={{ fontSize: "0.85rem", fontWeight: 800, color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 14px 0" }}>
                📍 À Découvrir ({todo.length})
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {todo.map(e => (
                  <ProgrammeCard key={e.id} entry={e} onToggle={toggleDone} onRemove={removeFromProgramme} />
                ))}
              </div>
            </section>
          )}

          {/* Liste Déjà visités */}
          {done.length > 0 && (
            <section>
              <h2 style={{ fontSize: "0.85rem", fontWeight: 800, color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 14px 0" }}>
                ✓ Déjà Visités ({done.length})
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {done.map(e => (
                  <ProgrammeCard key={e.id} entry={e} onToggle={toggleDone} onRemove={removeFromProgramme} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
