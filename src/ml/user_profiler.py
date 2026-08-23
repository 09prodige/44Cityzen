import os
import json
import pandas as pd
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "")

# 🃏 Collection étendue des cartes de Swipe (15 cartes multi-hubs)
SWIPE_CARDS = [
    # HUB RESTAURANTS
    {"id": "resto_gastro", "title": "🍽️ Dîner Gastronomique", "subtitle": "Étoilé, Raffiné & Dégustation", "category": "Restauration", "tags": ["gastronomie", "restaurant", "luxe", "dégustation", "chef", "raffiné", "vin"], "image": "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=600&q=80"},
    {"id": "resto_street", "title": "🌮 Street Food Local", "subtitle": "Food Truck, Rapide & Convivial", "category": "Restauration", "tags": ["street food", "restaurant", "burger", "rapide", "food truck", "tacos", "décontracté"], "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80"},
    {"id": "resto_brasserie", "title": "🍻 Brasserie Traditionnelle", "subtitle": "Bistrot, Convivial & Copieux", "category": "Restauration", "tags": ["brasserie", "restaurant", "bistrot", "viande", "terroir", "traditionnel"], "image": "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=600&q=80"},
    
    # HUB HOTELS / HEBERGEMENTS
    {"id": "hotel_luxe", "title": "🛎️ Hôtel 4 Étoiles & Spa", "subtitle": "Détente, Piscine & Confort", "category": "Hébergement", "tags": ["hôtel", "luxe", "spa", "détente", "piscine", "confort", "chambre"], "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80"},
    {"id": "hotel_nature", "title": "🏕️ Nuit Insolite en Nature", "subtitle": "Cabane, Tente & Bivouac", "category": "Hébergement", "tags": ["hôtel", "insolite", "nature", "cabane", "camping", "forêt", "bivouac"], "image": "https://images.unsplash.com/photo-1504280195971-9659f81640cc?auto=format&fit=crop&w=600&q=80"},
    {"id": "hotel_boutique", "title": "🛌 Boutique Hôtel Design", "subtitle": "Urbain, Déco & Intimiste", "category": "Hébergement", "tags": ["hôtel", "boutique", "design", "urbain", "intimiste", "centre-ville"], "image": "https://images.unsplash.com/photo-1551882547-ff40eb0d8e73?auto=format&fit=crop&w=600&q=80"},
    
    # HUB CULTURE / PATRIMOINE
    {"id": "culture_musee", "title": "🖼️ Musée d'Arts", "subtitle": "Expositions, Peintures & Silence", "category": "Culture", "tags": ["musée", "culture", "art", "exposition", "peinture", "galerie"], "image": "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=600&q=80"},
    {"id": "culture_chateau", "title": "🏰 Château Historique", "subtitle": "Histoire, Architecture & Remparts", "category": "Culture", "tags": ["château", "culture", "patrimoine", "histoire", "architecture", "visite", "remparts"], "image": "https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?auto=format&fit=crop&w=600&q=80"},
    {"id": "culture_theatre", "title": "🎭 Théâtre & Spectacle Vivant", "subtitle": "Comédie, Drame & Scène", "category": "Culture", "tags": ["théâtre", "culture", "spectacle", "scène", "comédie", "acteur"], "image": "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=600&q=80"},
    
    # HUB EVENEMENTS / NUIT
    {"id": "event_rock", "title": "🎸 Concert Live Rock", "subtitle": "Énergie, Live & Décibels", "category": "Événement", "tags": ["événement", "rock", "concert", "musique", "live", "festival", "scène"], "image": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80"},
    {"id": "event_electro", "title": "⚡ Festival Électro", "subtitle": "Basses, Nuit & Danse", "category": "Événement", "tags": ["événement", "électro", "techno", "festival", "nuit", "clubbing"], "image": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80"},
    {"id": "event_match", "title": "⚽ Match Sportif", "subtitle": "Supporters, Stade & Ambiance", "category": "Événement", "tags": ["événement", "sport", "match", "stade", "ambiance", "foot", "équipe"], "image": "https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=600&q=80"},
    
    # HUB LOISIRS / PLEIN AIR
    {"id": "loisir_parc", "title": "🌿 Balade en Parc Botanique", "subtitle": "Nature, Famille & Détente", "category": "Loisir", "tags": ["loisir", "nature", "parc", "jardin", "balade", "famille", "détente"], "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80"},
    {"id": "loisir_nautique", "title": "🛶 Activité Nautique", "subtitle": "Paddle, Canoë & Rivière", "category": "Loisir", "tags": ["loisir", "nautique", "eau", "canoë", "paddle", "rivière", "sport"], "image": "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80"},
    {"id": "loisir_escape", "title": "🧩 Escape Game", "subtitle": "Enigmes, Amis & Chrono", "category": "Loisir", "tags": ["loisir", "escape game", "jeu", "énigme", "amis", "intérieur"], "image": "https://images.unsplash.com/photo-1518972554570-5b5840243eec?auto=format&fit=crop&w=600&q=80"}
]

def get_supabase() -> Client:
    return create_client(SUPABASE_URL, SUPABASE_KEY)

def compute_psychological_portrait(liked_tags: list) -> str:
    """Calcule le portrait selon les mots-clés les plus likés."""
    if not liked_tags:
        return "L'Électron Libre (Profil Curieux)"
    
    cats = {
        "gastronomie": 0, "hôtel": 0, "culture": 0, "événement": 0, "loisir": 0
    }
    
    for tag in liked_tags:
        if tag in ["gastronomie", "restaurant", "street food", "brasserie"]: cats["gastronomie"] += 1
        elif tag in ["hôtel", "luxe", "nature", "boutique"]: cats["hôtel"] += 1
        elif tag in ["musée", "château", "théâtre", "patrimoine"]: cats["culture"] += 1
        elif tag in ["événement", "rock", "électro", "sport", "festival"]: cats["événement"] += 1
        elif tag in ["loisir", "parc", "nautique", "escape game", "nature"]: cats["loisir"] += 1

    top_cat = max(cats, key=cats.get)
    if top_cat == "gastronomie": return "L'Épicurien Gourmet"
    elif top_cat == "hôtel": return "L'Amateur de Confort & d'Évasion"
    elif top_cat == "culture": return "L'Esthète Cultivé"
    elif top_cat == "événement": return "Le Festif Noctambule"
    elif top_cat == "loisir": return "L'Aventurier Plein Air"
    
    return "Le Citoyen Polyvalent"

def save_user_profile(email: str, nom: str, age: int, liked_card_ids: list) -> dict:
    liked_tags = []
    for card in SWIPE_CARDS:
        if card["id"] in liked_card_ids:
            liked_tags.extend(card["tags"])
    
    liked_tags = list(set(liked_tags))
    portrait = compute_psychological_portrait(liked_tags)
    
    user_payload = {
        "email": email,
        "nom": nom,
        "age": age,
        "portrait_psy": portrait,
        "tags_preferences": liked_tags,
        # Pour une vraie V2, on stockerait un vecteur Numpy embeddé
        "vector_profile": {"tags": liked_tags} 
    }
    
    try:
        supabase = get_supabase()
        response = supabase.table("utilisateurs").upsert(user_payload, on_conflict="email").execute()
        if response.data:
            print(f"[OK] Profil enregistre Supabase : {email}")
            return response.data[0]
    except Exception as e:
        print(f"[INFO] Profil utilisateur cree en session : {email} ({e})")
    
    return user_payload

if __name__ == "__main__":
    test_user = save_user_profile("citoyen44@nantes.fr", "Alexia", 24, ["resto_gastro", "hotel_luxe", "culture_musee"])
    print("Portrait genere :", test_user["portrait_psy"])
    print("Tags d'appetence :", test_user["tags_preferences"])
