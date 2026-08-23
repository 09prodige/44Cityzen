import React, { useState } from "react";
import { X, CalendarDays, StickyNote, Check, Clock, Calendar } from "lucide-react";
import { useProgramme } from "../context/ProgrammeContext";

export default function PlanModal({ offre, onClose, user }) {
  const { addToProgramme, isProgrammed } = useProgramme();
  
  // Par défaut : aujourd'hui
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today;
  });
  const [useCustomDate, setUseCustomDate] = useState(false);
  const [customDateValue, setCustomDateValue] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const alreadyIn = isProgrammed(offre?.nom);

  if (!offre) return null;

  const handleAdd = async () => {
    setLoading(true);
    let finalDate = "";
    
    const targetDate = useCustomDate && customDateValue 
      ? new Date(customDateValue) 
      : (selectedDate || new Date());
      
    if (selectedTime) {
      const [hours, minutes] = selectedTime.split(":");
      targetDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0);
    } else {
      targetDate.setHours(14, 0, 0); // 14h par défaut
    }
    finalDate = targetDate.toISOString();
    
    await addToProgramme(offre, finalDate, note, user?.email);
    setLoading(false);
    setSuccess(true);
    setTimeout(() => onClose(), 1000);
  };

  const handleOverlay = (e) => { 
    if (e.target === e.currentTarget) onClose(); 
  };

  return (
    <div className="modal-overlay" onClick={handleOverlay} style={{ zIndex: 10000, padding: '12px' }}>
      <div className="modal-content" style={{ maxWidth: '460px', maxHeight: '88vh', display: 'flex', flexDirection: 'column' }}>
        
        {/* Header Fixe */}
        <div style={{
          padding: "18px 20px 14px 20px",
          borderBottom: "1px solid var(--border-light)",
          display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px",
          backgroundColor: "#FFFFFF", flexShrink: 0
        }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'var(--mint-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mint)' }}>
                <CalendarDays size={16} />
              </div>
              <h3 style={{ margin: 0, fontSize: "1.1rem", color: "var(--text-main)", fontWeight: 800 }}>
                Planifier ma visite
              </h3>
            </div>
            <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '320px' }}>
              {offre.nom}
            </p>
          </div>

          <button
            onClick={onClose}
            style={{
              flexShrink: 0, width: "32px", height: "32px", borderRadius: "50%",
              backgroundColor: "var(--bg-surface-subtle)", border: "1px solid var(--border-light)",
              color: "var(--text-secondary)", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s"
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body Déroulant */}
        <div style={{ padding: "18px 20px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "16px", backgroundColor: "#FFFFFF" }}>
          
          {alreadyIn && !success && (
            <div style={{
              padding: "10px 14px", borderRadius: "var(--radius-md)",
              backgroundColor: "var(--mint-light)", border: "1px solid rgba(0,138,59,0.2)",
              color: "var(--mint)", fontSize: "0.82rem", fontWeight: 600,
              display: "flex", alignItems: "center", gap: "6px"
            }}>
              <Check size={16} /> Déjà dans votre programme. Vous pouvez ajouter une autre date.
            </div>
          )}

          {success ? (
            <div style={{
              padding: "24px 16px", borderRadius: "var(--radius-lg)",
              backgroundColor: "#DCFCE7", border: "1px solid #86EFAC",
              color: "#15803D", fontSize: "1rem", fontWeight: 800,
              display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", justifyContent: "center",
              textAlign: "center"
            }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#15803D', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check size={24} />
              </div>
              <span>Ajouté avec succès à votre programme !</span>
            </div>
          ) : (
            <>
              {/* Sélecteur de date (Pills horizontales ou sélecteur classique) */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ color: "var(--text-main)", fontSize: "0.88rem", fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={15} color="var(--mint)" /> Date de la sortie
                  </label>
                  <button
                    type="button"
                    onClick={() => setUseCustomDate(!useCustomDate)}
                    style={{ background: 'none', border: 'none', color: 'var(--mint)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                  >
                    {useCustomDate ? "← Choix rapide" : "Autre date 📅"}
                  </button>
                </div>

                {useCustomDate ? (
                  <input
                    type="date"
                    value={customDateValue}
                    onChange={(e) => setCustomDateValue(e.target.value)}
                    style={{
                      width: "100%", padding: "10px 14px", borderRadius: "var(--radius-md)",
                      backgroundColor: "var(--bg-surface-subtle)", border: "1px solid var(--border-light)",
                      color: "var(--text-main)", fontSize: "0.95rem", boxSizing: "border-box"
                    }}
                  />
                ) : (
                  <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }} className="no-scrollbar">
                    {Array.from({ length: 10 }).map((_, i) => {
                      const d = new Date();
                      d.setDate(d.getDate() + i);
                      const isSelected = selectedDate?.toDateString() === d.toDateString();
                      const dayName = d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '');
                      
                      return (
                        <div
                          key={i}
                          onClick={() => setSelectedDate(d)} 
                          style={{ 
                            flexShrink: 0, width: '52px', height: '58px', 
                            borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', 
                            alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                            backgroundColor: isSelected ? 'var(--mint)' : 'var(--bg-surface-subtle)',
                            color: isSelected ? '#FFFFFF' : 'var(--text-main)',
                            border: isSelected ? '1px solid var(--mint)' : '1px solid var(--border-light)',
                            boxShadow: isSelected ? 'var(--shadow-mint)' : 'none',
                            transition: 'all 0.15s ease',
                            transform: isSelected ? 'scale(1.04)' : 'scale(1)'
                          }}
                        >
                          <span style={{ fontSize: '0.7rem', opacity: isSelected ? 0.9 : 0.7, textTransform: 'capitalize', fontWeight: 700 }}>
                            {dayName}
                          </span>
                          <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                            {d.getDate()}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Heure de visite */}
              <div>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-main)", fontSize: "0.88rem", marginBottom: "6px", fontWeight: 700 }}>
                  <Clock size={15} color="var(--mint)" /> Heure indicative (optionnel)
                </label>
                <input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  style={{
                    width: "100%", padding: "10px 14px", borderRadius: "var(--radius-md)",
                    backgroundColor: "var(--bg-surface-subtle)", border: "1px solid var(--border-light)",
                    color: "var(--text-main)", fontSize: "0.95rem", boxSizing: "border-box"
                  }}
                />
              </div>

              {/* Note personnelle */}
              <div>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-main)", fontSize: "0.88rem", marginBottom: "6px", fontWeight: 700 }}>
                  <StickyNote size={15} color="var(--mint)" /> Note personnelle (optionnel)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ex : Table réservée, billets achetés, y aller en tramway..."
                  rows={2}
                  style={{
                    width: "100%", padding: "10px 14px", borderRadius: "var(--radius-md)",
                    backgroundColor: "var(--bg-surface-subtle)", border: "1px solid var(--border-light)",
                    color: "var(--text-main)", fontSize: "0.9rem", resize: "none",
                    fontFamily: "inherit", boxSizing: "border-box"
                  }}
                />
              </div>
            </>
          )}

        </div>

        {/* Footer Fixe avec Boutons d'Action */}
        {!success && (
          <div style={{
            padding: "14px 20px 18px 20px",
            borderTop: "1px solid var(--border-light)",
            display: "flex", gap: "10px",
            backgroundColor: "#FFFFFF",
            flexShrink: 0
          }}>
            <button
              onClick={onClose}
              className="btn-secondary"
              style={{ flex: 1, padding: "10px 14px", fontSize: "0.9rem" }}
            >
              Annuler
            </button>
            <button
              onClick={handleAdd}
              disabled={loading}
              className="btn-primary"
              style={{ flex: 2, padding: "10px 16px", fontSize: "0.92rem" }}
            >
              <CalendarDays size={16} />
              {loading ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
