import React, { useState, useEffect } from "react";
import { MapPin, Car, Users, Euro, Accessibility, Heart, Sun, Dumbbell, Save, Edit3, Mail, Sparkles, CheckCircle2 } from "lucide-react";
import { API_BASE_URL } from "../utils/constants";

const AVATARS = [
  "🎩","🐶","🐱","🦊","🐸","🦋","🚀","🌟","🎸","🌈",
  "🦁","🐼","🦄","🐉","🎭","🏄","🧙","🕵️","🦾","🌺",
  "🐧","🦩","🐺","🦝","🎯","⚡","🔥","🌊","🍀","🎪",
];

const TRANSPORT_LABELS = {
  voiture: "🚗 Voiture",
  velo: "🚲 Vélo / Mobilité douce",
  transports: "🚇 Transports en commun",
  marche: "🚶 Marche à pied",
};
const FAMILLE_LABELS = {
  solo: "👤 Solo / Citoyen",
  couple: "💑 En couple",
  parent: "👨‍👧 En famille avec enfant(s)",
  amis: "👥 Groupe d'amis / Colocataires",
};
const BUDGET_LABELS = {
  petit_budget: "€ Économique / Réduit",
  intermediaire: "€€ Modéré / Équilibré",
  confort: "€€€ Confort / Régulier",
  luxe: "€€€€ Prestige / Gastronomique",
};

function Badge({ children, color = "var(--mint)", bg }) {
  return (
    <span style={{
      padding: "5px 12px", borderRadius: "var(--radius-full)", fontSize: "0.82rem", fontWeight: 700,
      backgroundColor: bg || `${color}15`, color: color, border: `1px solid ${color}30`,
      display: "inline-flex", alignItems: "center", gap: "4px"
    }}>
      {children}
    </span>
  );
}

export default function Profile({ user, onLogout, onUpdateUser }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ ...user, regimes_alimentaires: user?.regimes_alimentaires || [] });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [communes, setCommunes] = useState([]);

  useEffect(() => {
    fetch("https://geo.api.gouv.fr/departements/44/communes?fields=nom&format=json")
      .then(res => res.json())
      .then(data => setCommunes(data.map(c => c.nom).sort()))
      .catch(err => console.error("Erreur API Geo:", err));
  }, []);

  if (!user) return null;

  const handleInputChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleCheckboxToggle = (field, value) => {
    setFormData(prev => {
      const current = prev[field] || [];
      return current.includes(value)
        ? { ...prev, [field]: current.filter(v => v !== value) }
        : { ...prev, [field]: [...current, value] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      const res = await fetch(`${API_BASE_URL}/api/profile/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.status === "success") {
        setMessage({ type: "success", text: "Profil et signaux IA mis à jour avec succès !" });
        setIsEditing(false);
        if (onUpdateUser) onUpdateUser(data.user);
      } else {
        setMessage({ type: "error", text: data.error || "Erreur lors de la sauvegarde" });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Erreur de connexion au serveur API." });
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%", padding: "12px 16px",
    backgroundColor: "var(--bg-surface-subtle)", border: "1px solid var(--border-light)",
    borderRadius: "var(--radius-md)", color: "var(--text-main)", fontSize: "0.95rem", boxSizing: "border-box", marginTop: "6px", outline: "none"
  };
  const sectionStyle = {
    backgroundColor: "#FFFFFF", padding: "26px", borderRadius: "var(--radius-xl)",
    border: "1px solid var(--border-light)", marginBottom: "20px", boxShadow: "var(--shadow-sm)"
  };
  const labelStyle = { color: "var(--text-secondary)", fontSize: "0.85rem", display: "block", fontWeight: 700 };

  return (
    <div style={{ maxWidth: "960px", margin: "0 auto", paddingBottom: "60px" }}>

      {/* ── HERO PROFILE BANNER ── */}
      <div style={{
        background: "var(--hero-gradient)",
        borderRadius: "var(--radius-xl)",
        padding: "32px", marginBottom: "28px",
        display: "flex", alignItems: "center", gap: "24px", flexWrap: "wrap",
        boxShadow: "var(--shadow-lg)", position: "relative", overflow: "hidden"
      }}>
        {/* Motif décoratif */}
        <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '200px', height: '200px', borderRadius: '50%', background: 'var(--yellow-gradient)', opacity: 0.15, filter: 'blur(35px)' }} />

        {/* Avatar */}
        <div style={{
          width: "84px", height: "84px", borderRadius: "50%",
          background: "var(--yellow-gradient)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "2.6rem", flexShrink: 0, boxShadow: "0 8px 20px rgba(0,0,0,0.25)", zIndex: 1
        }}>
          {user.avatar || user.nom?.charAt(0)}
        </div>

        {/* Infos */}
        <div style={{ flex: 1, minWidth: "220px", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <h1 style={{ margin: 0, fontSize: "1.8rem", color: "#FFFFFF", fontWeight: 800 }}>{user.nom}</h1>
            <span style={{ backgroundColor: "var(--yellow-gradient)", color: "#0F172A", padding: "3px 10px", borderRadius: "100px", fontSize: "0.75rem", fontWeight: 800 }}>
              Profil Actif
            </span>
          </div>
          
          <div style={{ margin: "0 0 14px 0", color: "rgba(255,255,255,0.85)", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Mail size={14} /> {user.email}</span>
            {user.ville_residence && <><span>·</span><span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={14} /> {user.ville_residence}</span></>}
            {user.profession && <><span>·</span> <span>{user.profession}</span></>}
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {user.moyen_transport && <Badge color="#FFFFFF" bg="rgba(255,255,255,0.2)">{TRANSPORT_LABELS[user.moyen_transport] || user.moyen_transport}</Badge>}
            {user.budget_sortie && <Badge color="#0F172A" bg="var(--yellow-gradient)">{BUDGET_LABELS[user.budget_sortie] || user.budget_sortie}</Badge>}
            {user.besoin_pmr && <Badge color="#FFFFFF" bg="rgba(0,138,59,0.5)">♿ Accessible PMR</Badge>}
            {user.animaux_compagnie && <Badge color="#FFFFFF" bg="rgba(0,138,59,0.5)">🐾 Animaux</Badge>}
          </div>
        </div>

        {/* Bouton Modifier */}
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="btn-yellow"
            style={{ padding: "10px 22px", fontSize: "0.9rem", zIndex: 1 }}
          >
            <Edit3 size={16} /> Modifier mon profil
          </button>
        )}
      </div>

      {/* Message feedback */}
      {message.text && (
        <div style={{
          padding: "14px 20px", borderRadius: "var(--radius-md)", marginBottom: "24px",
          backgroundColor: message.type === "success" ? "#DCFCE7" : "#FEE2E2",
          color: message.type === "success" ? "#15803D" : "#B91C1C",
          border: `1px solid ${message.type === "success" ? "#86EFAC" : "#FCA5A5"}`,
          fontWeight: 600, display: "flex", alignItems: "center", gap: "8px"
        }}>
          {message.type === "success" ? <CheckCircle2 size={18} /> : "⚠️"} {message.text}
        </div>
      )}

      {isEditing ? (
        <form onSubmit={handleSubmit}>

          {/* SÉLECTEUR AVATAR */}
          <div style={sectionStyle}>
            <h3 style={{ marginTop: 0, color: "var(--mint)", fontSize: "1.05rem", fontWeight: 800, marginBottom: "16px" }}>
              🎭 Choisissez votre avatar
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {AVATARS.map(av => {
                const selected = formData.avatar === av;
                return (
                  <button
                    key={av}
                    type="button"
                    onClick={() => handleInputChange("avatar", av)}
                    style={{
                      width: "50px", height: "50px", borderRadius: "14px", fontSize: "1.6rem",
                      cursor: "pointer", border: selected ? "2px solid var(--mint)" : "1px solid var(--border-light)",
                      backgroundColor: selected ? "var(--mint-light)" : "#FFFFFF",
                      transition: "all 0.15s ease",
                      transform: selected ? "scale(1.15)" : "scale(1)",
                      boxShadow: selected ? "var(--shadow-mint)" : "none"
                    }}
                  >
                    {av}
                  </button>
                );
              })}
            </div>
          </div>

          {/* IDENTITÉ */}
          <div style={sectionStyle}>
            <h3 style={{ marginTop: 0, color: "var(--text-main)", fontSize: "1.1rem", fontWeight: 800, marginBottom: "18px" }}>
              👤 Identité & Localisation
            </h3>
            <div className="grid-2-cols" style={{ gap: "16px" }}>
              <div><label style={labelStyle}>Nom / Prénom</label><input type="text" value={formData.nom} onChange={e => handleInputChange("nom", e.target.value)} style={inputStyle} required /></div>
              <div><label style={labelStyle}>Âge</label><input type="number" value={formData.age} onChange={e => handleInputChange("age", parseInt(e.target.value) || 0)} min="0" max="120" style={inputStyle} required /></div>
              <div>
                <label style={labelStyle}>Commune de résidence (44)</label>
                <select value={formData.ville_residence || ""} onChange={e => handleInputChange("ville_residence", e.target.value)} style={inputStyle}>
                  <option value="">Sélectionnez une commune</option>
                  {communes.map((c, i) => <option key={i} value={c}>{c}</option>)}
                </select>
              </div>
              <div><label style={labelStyle}>Profession</label><input type="text" value={formData.profession || ""} onChange={e => handleInputChange("profession", e.target.value)} style={inputStyle} /></div>
            </div>
          </div>

          {/* MOBILITE & SITUATION */}
          <div style={sectionStyle}>
            <h3 style={{ marginTop: 0, color: "var(--text-main)", fontSize: "1.1rem", fontWeight: 800, marginBottom: "18px" }}>
              🚗 Mobilité & Situation Familiale
            </h3>
            <div className="grid-2-cols" style={{ gap: "16px" }}>
              <div>
                <label style={labelStyle}>Moyen de transport privilégié</label>
                <select value={formData.moyen_transport || "transports"} onChange={e => handleInputChange("moyen_transport", e.target.value)} style={inputStyle}>
                  <option value="voiture">🚗 Voiture</option>
                  <option value="velo">🚲 Vélo / Trottinette</option>
                  <option value="transports">🚇 Transports en commun (Tan)</option>
                  <option value="marche">🚶 Marche à pied</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Situation familiale</label>
                <select value={formData.situation_familiale || "solo"} onChange={e => handleInputChange("situation_familiale", e.target.value)} style={inputStyle}>
                  <option value="solo">👤 Célibataire / Solo</option>
                  <option value="couple">💑 En couple</option>
                  <option value="parent">👨‍👧 Parent avec enfant(s)</option>
                  <option value="amis">👥 Colocation / Groupe d'amis</option>
                </select>
              </div>
            </div>
          </div>

          {/* BUDGET & PREFERENCES */}
          <div style={sectionStyle}>
            <h3 style={{ marginTop: 0, color: "var(--text-main)", fontSize: "1.1rem", fontWeight: 800, marginBottom: "18px" }}>
              💶 Budget & Régimes alimentaires
            </h3>
            <div style={{ marginBottom: "20px" }}>
              <label style={labelStyle}>Gamme de prix habituelle</label>
              <select value={formData.budget_sortie || "intermediaire"} onChange={e => handleInputChange("budget_sortie", e.target.value)} style={inputStyle}>
                <option value="petit_budget">€ Petit budget (Étudiant, économe)</option>
                <option value="intermediaire">€€ Intermédiaire (Plaisir équilibré)</option>
                <option value="confort">€€€ Confort (Sorties régulières)</option>
                <option value="luxe">€€€€ Luxe / Prestige (Gastronomique)</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Régimes alimentaires spécifiques</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "10px" }}>
                {["vegetarien","vegan","halal","sans_gluten","sans_lactose"].map(reg => {
                  const isChecked = formData.regimes_alimentaires?.includes(reg);
                  return (
                    <label key={reg} style={{
                      display: "flex", alignItems: "center", gap: "8px",
                      backgroundColor: isChecked ? "var(--mint-light)" : "var(--bg-surface-subtle)",
                      padding: "8px 16px", borderRadius: "100px", cursor: "pointer",
                      border: isChecked ? "1px solid var(--mint)" : "1px solid var(--border-light)",
                      transition: "all 0.2s"
                    }}>
                      <input type="checkbox" checked={isChecked} onChange={() => handleCheckboxToggle("regimes_alimentaires", reg)} style={{ display: "none" }} />
                      <span style={{ color: isChecked ? "var(--mint)" : "var(--text-main)", fontWeight: isChecked ? 700 : 500, fontSize: "0.88rem" }}>
                        {reg.replace("_", " ")}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* CRITÈRES D'INCLUSIVITÉ */}
          <div style={sectionStyle}>
            <h3 style={{ marginTop: 0, color: "var(--text-main)", fontSize: "1.1rem", fontWeight: 800, marginBottom: "18px" }}>
              ✨ Critères d'accessibilité & Rythme
            </h3>
            <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-main)", cursor: "pointer", fontWeight: 600 }}>
                <input type="checkbox" checked={formData.besoin_pmr || false} onChange={e => handleInputChange("besoin_pmr", e.target.checked)} style={{ width: "18px", height: "18px", accentColor: "var(--mint)" }} />
                ♿ Accès PMR requis
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-main)", cursor: "pointer", fontWeight: 600 }}>
                <input type="checkbox" checked={formData.animaux_compagnie || false} onChange={e => handleInputChange("animaux_compagnie", e.target.checked)} style={{ width: "18px", height: "18px", accentColor: "var(--mint)" }} />
                🐾 Présence d'animaux
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-main)", cursor: "pointer", fontWeight: 600 }}>
                <input type="checkbox" checked={formData.pratique_sport || false} onChange={e => handleInputChange("pratique_sport", e.target.checked)} style={{ width: "18px", height: "18px", accentColor: "var(--mint)" }} />
                🏃 Activité physique régulière
              </label>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
            <button type="button" onClick={() => { setIsEditing(false); setFormData({ ...user, regimes_alimentaires: user?.regimes_alimentaires || [] }); }} className="btn-secondary">
              Annuler
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              <Save size={16} /> {loading ? "Enregistrement..." : "Enregistrer les modifications"}
            </button>
          </div>
        </form>

      ) : (
        /* AFFICHAGE LECTURE SEULE */
        <div className="grid-2-cols" style={{ gap: "20px" }}>
          
          <div style={sectionStyle}>
            <h3 style={{ marginTop: 0, color: "var(--text-main)", fontSize: "1.1rem", fontWeight: 800, marginBottom: "18px" }}>
              👤 Informations personnelles
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.92rem" }}>
              <p style={{ margin: 0, color: "var(--text-muted)" }}>
                <strong style={{ color: "var(--text-main)" }}>Âge :</strong> {user.age} ans
              </p>
              <p style={{ margin: 0, color: "var(--text-muted)" }}>
                <strong style={{ color: "var(--text-main)" }}>Profession :</strong> {user.profession || "Non renseignée"}
              </p>
              <p style={{ margin: 0, color: "var(--text-muted)" }}>
                <strong style={{ color: "var(--text-main)" }}>Commune :</strong> {user.ville_residence || "Non renseignée"}
              </p>
              <p style={{ margin: 0, color: "var(--text-muted)" }}>
                <strong style={{ color: "var(--text-main)" }}>Mode de déplacement :</strong> {TRANSPORT_LABELS[user.moyen_transport] || user.moyen_transport || "Non renseigné"}
              </p>
              <p style={{ margin: 0, color: "var(--text-muted)" }}>
                <strong style={{ color: "var(--text-main)" }}>Foyer :</strong> {FAMILLE_LABELS[user.situation_familiale] || user.situation_familiale || "Non renseigné"}
              </p>
            </div>
          </div>

          <div style={sectionStyle}>
            <h3 style={{ marginTop: 0, color: "var(--text-main)", fontSize: "1.1rem", fontWeight: 800, marginBottom: "18px" }}>
              🤖 Préférences & Signaux IA
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.92rem", marginBottom: "18px" }}>
              <p style={{ margin: 0, color: "var(--text-muted)" }}>
                <strong style={{ color: "var(--text-main)" }}>Budget habituel :</strong> {BUDGET_LABELS[user.budget_sortie] || user.budget_sortie || "Non renseigné"}
              </p>
              <p style={{ margin: 0, color: "var(--text-muted)" }}>
                <strong style={{ color: "var(--text-main)" }}>Rythme de sortie :</strong> {user.rythme_vie || "Surtout le week-end"}
              </p>
            </div>

            <h4 style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: 700, marginBottom: "8px" }}>
              Centres d'intérêt enregistrés :
            </h4>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {user.tags_preferences?.length > 0 ? (
                user.tags_preferences.map(t => <Badge key={t} color="var(--mint)">#{t}</Badge>)
              ) : (
                <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Aucun tag renseigné</span>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
