import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "../utils/constants";

const ProgrammeContext = createContext(null);
const API = API_BASE_URL;

export function ProgrammeProvider({ children, user }) {
  const [programme, setProgramme] = useState([]);
  const [loading, setLoading] = useState(false);

  // Charger le programme depuis Supabase quand l utilisateur est connu
  const fetchProgramme = useCallback(async (email) => {
    if (!email) return;
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/programme?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      if (data.status === "success") setProgramme(data.items);
    } catch (e) {
      console.warn("[Programme] Erreur chargement:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.email) fetchProgramme(user.email);
    else setProgramme([]);
  }, [user?.email, fetchProgramme]);

  const addToProgramme = useCallback(async (offre, date, note = "", userEmail) => {
    if (!userEmail) return null;
    try {
      const res = await fetch(`${API}/api/programme/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email:       userEmail,
          nom:         offre.nom,
          type_offre:  offre.type_offre || "",
          categorie:   offre.categorie || "",
          ville:       offre.ville || "",
          adresse:     offre.adresse || "",
          lien_image:  offre.lien_image || "",
          description: offre.description || "",
          telephone:   offre.telephone || "",
          site_web:    offre.site_web || "",
          date_visite: date || null,
          note:        note,
        }),
      });
      const data = await res.json();
      if (data.status === "success" && data.item) {
        setProgramme(prev => [data.item, ...prev]);
        return data.item;
      }
    } catch (e) {
      console.warn("[Programme] Erreur add:", e);
    }
    return null;
  }, []);

  const removeFromProgramme = useCallback(async (id) => {
    try {
      await fetch(`${API}/api/programme/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "delete" }),
      });
      setProgramme(prev => prev.filter(e => e.id !== id));
    } catch (e) {
      console.warn("[Programme] Erreur delete:", e);
    }
  }, []);

  const toggleDone = useCallback(async (id) => {
    const entry = programme.find(e => e.id === id);
    if (!entry) return;
    const newDone = !entry.done;
    try {
      await fetch(`${API}/api/programme/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "toggle", done: newDone }),
      });
      setProgramme(prev => prev.map(e => e.id === id ? { ...e, done: newDone } : e));
    } catch (e) {
      console.warn("[Programme] Erreur toggle:", e);
    }
  }, [programme]);

  const isProgrammed = useCallback((nomOffre) => {
    return programme.some(e => e.nom === nomOffre);
  }, [programme]);

  return (
    <ProgrammeContext.Provider value={{ programme, loading, addToProgramme, removeFromProgramme, toggleDone, isProgrammed, fetchProgramme }}>
      {children}
    </ProgrammeContext.Provider>
  );
}

export function useProgramme() {
  const ctx = useContext(ProgrammeContext);
  if (!ctx) throw new Error("useProgramme must be used inside <ProgrammeProvider>");
  return ctx;
}
