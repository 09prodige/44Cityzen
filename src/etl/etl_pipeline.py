import os
import requests
import pandas as pd
from datetime import datetime
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "")

# -------------------------------------------------------------
# Configuration des Sources de Données (Nantes + Pays de la Loire)
# -------------------------------------------------------------
DATASETS_NANTES = [
    {
        "name": "Agenda des Événements Nantes Métropole",
        "url": "https://data.nantesmetropole.fr/api/explore/v2.1/catalog/datasets/244400404_agenda-evenements-nantes-metropole_v2/records",
        "type_offre": "EVENEMENT",
        "default_cat": "Événement / Concert"
    },
    {
        "name": "Animations Culturelles",
        "url": "https://data.nantesmetropole.fr/api/explore/v2.1/catalog/datasets/244400404_agenda-animations-culturelles-bibliotheque-municipale-nantes/records",
        "type_offre": "EVENEMENT",
        "default_cat": "Animation Culturelle"
    }
]

DATASETS_PDL = [
    {
        "name": "Restaurants (e-SPRIT)",
        "url": "https://data.paysdelaloire.fr/api/explore/v2.1/catalog/datasets/234400034_070-008_offre-touristique-restaurants-rpdl/records",
        "type_offre": "RESTAURANT",
        "default_cat": "Restauration"
    },
    {
        "name": "Hôtels (e-SPRIT)",
        "url": "https://data.paysdelaloire.fr/api/explore/v2.1/catalog/datasets/234400034_070-006_offre-touristique-hotels-rpdl/records",
        "type_offre": "HOTEL",
        "default_cat": "Hébergement"
    },
    {
        "name": "Patrimoine Culturel (e-SPRIT)",
        "url": "https://data.paysdelaloire.fr/api/explore/v2.1/catalog/datasets/234400034_070-012_offre-touristique-patrimoineculturel-rpdl/records",
        "type_offre": "CULTURE",
        "default_cat": "Musée / Patrimoine"
    },
    {
        "name": "Activités Touristiques (e-SPRIT)",
        "url": "https://data.paysdelaloire.fr/api/explore/v2.1/catalog/datasets/234400034_070-011_offre-touristique-activites-rpdl/records",
        "type_offre": "LOISIR",
        "default_cat": "Loisirs & Activités"
    },
    {
        "name": "Campings / Hôtellerie de plein air (e-SPRIT)",
        "url": "https://data.paysdelaloire.fr/api/explore/v2.1/catalog/datasets/234400034_070-005_offre-touristique-hotelleries-de-plein-air-rpdl/records",
        "type_offre": "HOTEL",
        "default_cat": "Camping"
    },
    {
        "name": "Lieux de Patrimoine Culturel (Loire-Atlantique)",
        "url": "https://data.loire-atlantique.fr/api/explore/v2.1/catalog/datasets/793866443_lieux-de-patrimoine-culturel-en-loire-atlantique/records",
        "type_offre": "CULTURE",
        "default_cat": "Patrimoine Historique"
    }
]

def init_supabase() -> Client:
    if not SUPABASE_URL or not SUPABASE_KEY:
        raise ValueError("SUPABASE_URL et SUPABASE_KEY doivent etre definis dans .env")
    return create_client(SUPABASE_URL, SUPABASE_KEY)

def fetch_dataset(url: str, limit: int = 50, extra_params: dict = None) -> list:
    try:
        params = {"limit": limit}
        if extra_params:
            params.update(extra_params)
        r = requests.get(url, params=params, timeout=15)
        r.raise_for_status()
        return r.json().get("results", [])
    except Exception as e:
        print(f"[WARN] Erreur fetch API ({url}): {e}")
        return []

def clean_str(val) -> str:
    """Convertit une valeur en string propre, gère None et listes."""
    if val is None:
        return ""
    if isinstance(val, list):
        return ", ".join([str(v) for v in val if v])
    return str(val).strip()

def extract_nantes_record(item: dict, type_offre: str, default_cat: str) -> dict:
    nom = item.get("nom") or item.get("titre") or item.get("nom_lieu") or "Offre Inconnue"
    description = item.get("description_evt") or item.get("chapeau") or item.get("resume") or item.get("info_suppl_evt") or ""
    
    date_debut, date_fin = None, None
    date_debut_raw = item.get("date") or item.get("date_debut")
    date_fin_raw = item.get("date_fin") or date_debut_raw
    if date_debut_raw:
        try:
            date_debut = datetime.strptime(str(date_debut_raw)[:10], "%Y-%m-%d").date().isoformat()
        except Exception:
            date_debut = None
    if date_fin_raw:
        try:
            date_fin = datetime.strptime(str(date_fin_raw)[:10], "%Y-%m-%d").date().isoformat()
        except Exception:
            date_fin = date_debut

    ville = item.get("ville") or item.get("commune") or "Nantes"
    latitude, longitude = None, None
    latlong = item.get("location_latlong") or item.get("geo_point_2d") or item.get("location") or {}
    if isinstance(latlong, dict):
        latitude = latlong.get("lat")
        longitude = latlong.get("lon")
    elif isinstance(latlong, list) and len(latlong) == 2:
        latitude = latlong[0]
        longitude = latlong[1]

    types = item.get("types_libelles") or []
    themes = item.get("themes_libelles") or []
    cat_list = types + themes
    categorie = ", ".join(cat_list) if cat_list else default_cat
    lien_image = item.get("media_url") or item.get("illustration") or ""

    # Infos de contact (données Nantes)
    adresse = clean_str(item.get("adresse") or item.get("lieu"))
    telephone = clean_str(item.get("tel") or item.get("telephone"))
    site_web = clean_str(item.get("url") or item.get("site_web") or item.get("lien"))

    return {
        "nom": str(nom).strip(),
        "description": str(description).strip(),
        "type_offre": type_offre,
        "date_debut": date_debut,
        "date_fin": date_fin,
        "ville": str(ville).strip(),
        "adresse": adresse,
        "latitude": float(latitude) if latitude is not None else None,
        "longitude": float(longitude) if longitude is not None else None,
        "categorie": str(categorie).strip(),
        "lien_image": str(lien_image).strip(),
        "telephone": telephone,
        "site_web": site_web,
        "horaires_ouverture": None,
        "tarifs": None,
        "moyens_paiement": None,
        "animaux_acceptes": None,
        "accessibilite_pmr": None,
        "equipements": None,
        "langues_accueil": None
    }

def extract_pdl_record(item: dict, type_offre: str, default_cat: str) -> dict:
    nom = item.get("nomoffre") or "Offre Inconnue"
    
    # Construction description enrichie depuis les services + labels
    services = str(item.get("services", "") or "").replace("##", ", ")
    labels = str(item.get("labels", "") or "").replace("##", ", ")
    equipements_raw = item.get("equipements") or []
    
    desc_parts = [p for p in [services, labels] if p.strip(" ,")]
    description = ". ".join(desc_parts).strip(". ")
    if not description and equipements_raw:
        description = "Équipements : " + ", ".join(equipements_raw[:5])

    ville = item.get("commune") or "Loire-Atlantique"
    latitude = item.get("latitude") or item.get("gmaplatitude0")
    longitude = item.get("longitude") or item.get("gmaplongitude0")

    # Adresse complète
    adresse_parts = [item.get("adresse1"), item.get("adresse2"), item.get("adresse3")]
    adresse = ", ".join([p for p in adresse_parts if p and str(p).strip()])
    if item.get("codepostal") and ville:
        adresse = (adresse + " " + str(item.get("codepostal", "")) + " " + str(ville)).strip()

    # Types et rubriques e-SPRIT
    type_detail = str(item.get("type", "") or "").replace("##", ", ")
    cat_detail_raw = item.get("categorie") or ""
    if isinstance(cat_detail_raw, list):
        cat_detail = ", ".join(cat_detail_raw)
    else:
        cat_detail = str(cat_detail_raw).replace("##", ", ")
    categorie = f"{type_detail} {cat_detail}".strip() or default_cat

    # Contact
    tel_raw = item.get("commtel") or item.get("commmob")
    if isinstance(tel_raw, list):
        telephone = tel_raw[0] if tel_raw else ""
    else:
        telephone = clean_str(tel_raw)
    
    web_raw = item.get("commweb")
    if isinstance(web_raw, list):
        site_web = web_raw[0] if web_raw else ""
    else:
        site_web = clean_str(web_raw)
    
    # Tarifs
    tarifs_raw = item.get("tarifs")
    if isinstance(tarifs_raw, list):
        tarifs = ", ".join([str(t) for t in tarifs_raw if t])
    else:
        tarifs = clean_str(tarifs_raw)

    # Moyens de paiement
    paiement_raw = item.get("modepaiement")
    if isinstance(paiement_raw, list):
        moyens_paiement = [str(p) for p in paiement_raw if p]
    elif isinstance(paiement_raw, str) and paiement_raw:
        moyens_paiement = [paiement_raw]
    else:
        moyens_paiement = None

    # Animaux & PMR
    animaux_raw = item.get("animauxacceptes") or item.get("animaux_acceptes")
    if isinstance(animaux_raw, list):
        animaux_raw = animaux_raw[0] if animaux_raw else ""
    
    if isinstance(animaux_raw, str):
        animaux_acceptes = animaux_raw.lower() in ["oui", "true", "1", "yes"]
    elif isinstance(animaux_raw, bool):
        animaux_acceptes = animaux_raw
    else:
        animaux_acceptes = None

    pmr_raw = item.get("spaccessibilite") or item.get("labeltourismehandicap")
    if isinstance(pmr_raw, str):
        accessibilite_pmr = pmr_raw.lower() in ["oui", "true", "1", "yes"]
    elif isinstance(pmr_raw, bool):
        accessibilite_pmr = pmr_raw
    else:
        accessibilite_pmr = None

    # Équipements
    if isinstance(equipements_raw, list) and equipements_raw:
        equipements = [str(e) for e in equipements_raw if e]
    else:
        equipements = None

    # Langues
    langues_raw = item.get("languesparleesaccueil")
    if isinstance(langues_raw, list):
        langues_accueil = [str(l) for l in langues_raw if l]
    else:
        langues_accueil = None
        
    # Horaires d'ouverture
    horaires_raw = item.get("ouvertures") or item.get("horaires")
    if isinstance(horaires_raw, list):
        horaires_ouverture = ", ".join([str(h) for h in horaires_raw if h])
    else:
        horaires_ouverture = clean_str(horaires_raw)

    return {
        "nom": str(nom).strip(),
        "description": str(description).strip(),
        "type_offre": type_offre,
        "date_debut": None,
        "date_fin": None,
        "ville": str(ville).strip(),
        "adresse": adresse,
        "latitude": float(latitude) if latitude is not None else None,
        "longitude": float(longitude) if longitude is not None else None,
        "categorie": str(categorie).strip(),
        "lien_image": "",
        "telephone": telephone,
        "site_web": site_web,
        "horaires_ouverture": horaires_ouverture or None,
        "tarifs": tarifs or None,
        "moyens_paiement": moyens_paiement,
        "animaux_acceptes": animaux_acceptes,
        "accessibilite_pmr": accessibilite_pmr,
        "equipements": equipements,
        "langues_accueil": langues_accueil
    }

def run_multi_etl():
    print("=== DÉMARRAGE PIPELINE ETL V2 MULTI-SOURCES (44CITYZEN) ===")
    supabase = init_supabase()
    all_cleaned = []
    
    # 1. Extraction Nantes (Événements)
    for ds in DATASETS_NANTES:
        print(f"[FETCH] Nantes : {ds['name']}...")
        raw = fetch_dataset(ds["url"], limit=100)
        for r in raw:
            c = extract_nantes_record(r, ds["type_offre"], ds["default_cat"])
            all_cleaned.append(c)
        print(f"[OK] {len(raw)} extraits.")

    # 2. Extraction Pays de la Loire e-SPRIT
    for ds in DATASETS_PDL:
        print(f"[FETCH] PDL : {ds['name']}...")
        extra = {"where": "codepostal LIKE '44%' OR commune LIKE 'Nantes%'"}
        raw = fetch_dataset(ds["url"], limit=100, extra_params=extra)
        for r in raw:
            c = extract_pdl_record(r, ds["type_offre"], ds["default_cat"])
            all_cleaned.append(c)
        print(f"[OK] {len(raw)} extraits.")

    # 3. Nettoyage et Insertion
    df_all = pd.DataFrame(all_cleaned)
    df_all = df_all.drop_duplicates(subset=["nom"])
    records = df_all.to_dict(orient="records")

    # Nettoyage NaN / valeurs vides pour JSON
    clean_records = []
    for r in records:
        clean_r = {}
        for k, v in r.items():
            try:
                if pd.isna(v):
                    clean_r[k] = None
                else:
                    clean_r[k] = v
            except (TypeError, ValueError):
                clean_r[k] = v  # Listes, bools etc. pas concernés par pd.isna
        # Nettoyer les chaînes vides
        if clean_r.get("telephone") == "":
            clean_r["telephone"] = None
        if clean_r.get("site_web") == "":
            clean_r["site_web"] = None
        if clean_r.get("tarifs") == "":
            clean_r["tarifs"] = None
        if clean_r.get("adresse") == "":
            clean_r["adresse"] = None
        clean_records.append(clean_r)

    if clean_records:
        try:
            res = supabase.table("offres_touristiques").upsert(clean_records, on_conflict="nom").execute()
            count = len(res.data) if res.data else 0
            print(f"[SUCCESS] {count} offres insérées/mises à jour dans Supabase !")
            
            # Statistiques
            with_tel = sum(1 for r in clean_records if r.get("telephone"))
            with_web = sum(1 for r in clean_records if r.get("site_web"))
            with_adr = sum(1 for r in clean_records if r.get("adresse"))
            with_pmr = sum(1 for r in clean_records if r.get("accessibilite_pmr") is True)
            with_pet = sum(1 for r in clean_records if r.get("animaux_acceptes") is True)
            print(f"  >> Telephone : {with_tel}/{len(clean_records)}")
            print(f"  >> Site web  : {with_web}/{len(clean_records)}")
            print(f"  >> Adresse   : {with_adr}/{len(clean_records)}")
            print(f"  >> PMR       : {with_pmr}/{len(clean_records)}")
            print(f"  >> Animaux   : {with_pet}/{len(clean_records)}")
        except Exception as e:
            print(f"[WARN] Erreur chargement Supabase : {e}")

if __name__ == "__main__":
    run_multi_etl()
