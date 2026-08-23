import os
import time
import requests
from dotenv import load_dotenv
from supabase import create_client

# 1. Charger les variables d'environnement
load_dotenv()

SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY")
GOOGLE_API_KEY = os.environ.get("GOOGLE_MAPS_API_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("❌ Erreur : Identifiants Supabase introuvables dans le fichier .env.")
    exit(1)

if not GOOGLE_API_KEY:
    print("❌ Erreur : Clé GOOGLE_MAPS_API_KEY introuvable dans le fichier .env.")
    print("\n👉 Pour obtenir une clé :")
    print("1. Va sur https://console.cloud.google.com/")
    print("2. Crée un projet et active l'API 'Places API (New)' ou 'Places API'.")
    print("3. Génère une clé d'API et colle-la dans ton fichier .env sous GOOGLE_MAPS_API_KEY.")
    exit(1)

# Initialiser le client Supabase
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

def get_google_photo_url(nom: str, ville: str):
    """
    Recherche le lieu sur Google Places et retourne l'URL de sa photo principale.
    """
    query = f"{nom} {ville}".strip()
    search_url = "https://maps.googleapis.com/maps/api/place/findplacefromtext/json"
    
    params = {
        "input": query,
        "inputtype": "textquery",
        "fields": "photos",
        "key": GOOGLE_API_KEY
    }
    
    try:
        response = requests.get(search_url, params=params)
        data = response.json()
        
        if data.get("status") == "OK" and data.get("candidates"):
            candidate = data["candidates"][0]
            if "photos" in candidate and len(candidate["photos"]) > 0:
                photo_ref = candidate["photos"][0]["photo_reference"]
                # Construit l'URL directe vers l'image Google (redirection automatique)
                photo_url = f"https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference={photo_ref}&key={GOOGLE_API_KEY}"
                return photo_url
    except Exception as e:
        print(f"⚠️ Erreur API Google pour '{query}' : {e}")
        
    return None

def run_enrichment():
    print("🔍 Récupération des offres depuis Supabase...")
    
    # On récupère toutes les offres (on pourrait paginer si la base était très volumineuse)
    response = supabase.table("offres_touristiques").select("id, nom, ville, lien_image").execute()
    offres = response.data
    
    if not offres:
        print("Aucune offre trouvée dans la base.")
        return

    # Filtrer celles qui n'ont pas d'image ou dont l'image est un vieux lien cassé / vide
    offres_sans_image = [o for o in offres if not o.get("lien_image") or o.get("lien_image").strip() == ""]
    
    print(f"✅ {len(offres_sans_image)} lieux nécessitent une vraie image Google Maps sur un total de {len(offres)}.")
    
    if len(offres_sans_image) == 0:
        print("Toutes les offres ont déjà une image !")
        return

    count_success = 0
    
    print("\n🚀 Démarrage du scraping Google Places API...")
    for idx, offre in enumerate(offres_sans_image):
        nom = offre.get("nom")
        ville = offre.get("ville", "Nantes") # par défaut Nantes
        
        print(f"[{idx+1}/{len(offres_sans_image)}] Recherche : {nom}...", end=" ")
        
        photo_url = get_google_photo_url(nom, ville)
        
        if photo_url:
            # Mise à jour dans Supabase
            supabase.table("offres_touristiques").update({"lien_image": photo_url}).eq("id", offre["id"]).execute()
            print("✅ Trouvé !")
            count_success += 1
        else:
            print("❌ Pas de photo.")
            
        # Petite pause pour respecter les limites de l'API Google
        time.sleep(0.1)
        
    print(f"\n🎉 Terminé ! {count_success} vraies images ajoutées à ta base de données.")

if __name__ == "__main__":
    run_enrichment()
