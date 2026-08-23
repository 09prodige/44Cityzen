import re
from datetime import datetime, timedelta

class IntentParser:
    """
    Analyseur d'intentions en Langage Naturel (NLP) pour 44Cityzen (V2).
    Extrait depuis une phrase en français :
    - Le HUB principal (type_offre) : RESTAURANT, HOTEL, CULTURE, EVENEMENT, LOISIR
    - Les dimensions transversales : standing, prix, ambiance, célébrité
    - La ville mentionnée
    - Les catégories de l'activité
    - La fenêtre temporelle
    """
    def __init__(self):
        # Dictionnaire des communes principales du 44
        self.cities_44 = [
            "nantes", "pornic", "saint-nazaire", "clisson", "chateaubriant", 
            "ancenis", "guerande", "rezé", "saint-herblain", "orvault", "vertou",
            "vallet", "carquefou", "la baule", "blain", "divatte-sur-loire"
        ]
        
        # HUB Principal (type_offre) - niveau 1
        self.hub_keywords = {
            "RESTAURANT": [
                "resto", "restaurant", "manger", "diner", "déjeuner", "gastronomie",
                "faim", "soif", "boire", "café", "fast food", "burger", "pizza",
                "kebab", "street food", "brasserie", "creperie", "food", "repas",
                "gourmand", "boulangerie", "glace", "bar", "boisson", "salade",
                "bistrot", "bistronomique", "tapas", "sushi", "ramen", "cuisine"
            ],
            "HOTEL": [
                "hotel", "hôtel", "dormir", "nuit", "hebergement", "hébergement",
                "chambre", "lit", "auberge", "camping", "bivouac", "logement",
                "spa", "motel", "gite", "gîte", "chambre d'hote", "séjour",
                "résidence", "appartement", "airbnb"
            ],
            "CULTURE": [
                "culture", "musee", "musée", "chateau", "château", "art", "peinture",
                "histoire", "patrimoine", "visite", "exposition", "galerie",
                "architecture", "monument", "eglise", "cathédrale", "sculpture",
                "mémoire", "abbaye", "tour", "remparts"
            ],
            "EVENEMENT": [
                "evenement", "événement", "concert", "festival", "spectacle",
                "theatre", "théâtre", "musique", "fete", "fête", "soirée", "match",
                "tournoi", "course", "foire", "salon", "danse", "animation",
                "comédie", "opéra", "cirque", "exposition temporaire"
            ],
            "LOISIR": [
                "loisir", "sport", "plein air", "nature", "parc", "jardin",
                "balade", "promenade", "velo", "vélo", "randonnee", "randonnée",
                "escape game", "nautique", "eau", "piscine", "jeu", "famille",
                "enfant", "enfants", "activité", "zoo", "animaux", "bowling",
                "laser game", "accrobranche", "escalade", "yoga"
            ]
        }

        # CATÉGORIES PAR HUB - niveau 2 (sous-catégories métier)
        self.subcategory_keywords = {
            # Sous-catégories RESTAURANT
            "rapide": ["fast food", "burger", "pizza", "kebab", "snack", "rapide", "bouchée", "street food", "tacos", "quick", "sandwiche"],
            "gastro": ["gastronomie", "étoilé", "chef", "dégustation", "michelin", "raffiné", "gourmet", "haute cuisine", "table d'hôte", "menu gastronomique"],
            "brasserie": ["brasserie", "bistrot", "terrasse", "viande", "traditionnel", "copieux", "steak", "crêperie", "moules frites"],
            # Sous-catégories HOTEL
            "luxe_hotel": ["palace", "luxueux", "5 étoiles", "suite", "prestige", "resort", "concierge", "champagne"],
            "insolite": ["insolite", "cabane", "atypique", "original", "tente", "péniche", "moulin", "yourte", "bulle"],
            "economique": ["auberge", "hostel", "pas cher", "bon marché", "budget", "abordable", "youth", "2 étoiles"],
            # Sous-catégories CULTURE
            "histoire": ["château", "patrimoine", "monument", "remparts", "médiéval", "abbaye", "history"],
            "art_visuel": ["musée", "art", "peinture", "galerie", "photo", "sculpture", "contemporain"],
            "spectacle_vivant": ["théâtre", "opéra", "cirque", "danse", "ballet", "comédie musicale"],
            # Sous-catégories EVENEMENT
            "musique_event": ["concert", "festival", "rock", "jazz", "électro", "live", "hip-hop", "techno", "clubbing"],
            "nocturne": ["soirée", "nuit", "clubbing", "discothèque", "after", "fête", "bar"],
            "sportif_event": ["match", "tournoi", "stade", "foot", "compétition", "équipe", "supporters"],
            # Sous-catégories LOISIR
            "nature_loisir": ["randonnée", "forêt", "parc", "jardin", "balade", "vélo", "nature"],
            "nautique": ["paddle", "canoë", "kayak", "bateau", "rivière", "mer", "nautique", "surf"],
            "ludique": ["escape game", "bowling", "laser game", "arcade", "énigme", "jeu"]
        }

        # DIMENSIONS TRANSVERSALES - s'appliquent à tout domaine
        self.transversal_keywords = {
            # Standing
            "haut_de_gamme": ["luxe", "chic", "étoilé", "prestigieux", "élégant", "premium", "exclusif", "raffiné", "de qualité", "haut de gamme", "5 étoiles", "4 étoiles"],
            "decontracte": ["simple", "modeste", "sans chichi", "populaire", "décontracté", "casual", "cool", "sympa", "convivial"],
            # Prix
            "abordable": ["pas cher", "abordable", "économique", "bon marché", "petit budget", "moins de 10", "petits prix", "gratuit", "free"],
            "cher": ["cher", "onéreux", "luxueux", "budget élevé", "haut de gamme", "premium"],
            # Célébrité
            "incontournable": ["célèbre", "incontournable", "fameux", "réputé", "touristique", "populaire", "connu", "top", "best", "meilleur", "recommandé"],
            "secret": ["caché", "secret", "méconnu", "atypique", "pépite", "confidentiel", "off", "rare", "découverte"],
            # Ambiance
            "festif": ["animé", "festif", "bruyant", "vivant", "ambiance", "chaleureux", "festif", "animée"],
            "calme": ["calme", "paisible", "tranquille", "reposant", "zen", "intimiste", "cosy", "romantique", "intime"]
        }

        # Mots-clés temporels
        self.temporal_keywords = {
            "weekend": ["ce week-end", "week-end", "weekend", "samedi", "dimanche"],
            "aujourd_hui": ["aujourd'hui", "ce soir", "maintenant", "ce midi"],
            "demain": ["demain"]
        }

    def parse_query(self, user_query: str) -> dict:
        """
        Analyse la requête en langage naturel et extrait un dictionnaire d'intentions structuré.
        """
        query_lower = user_query.lower()
        
        extracted_city = None
        extracted_hub = None
        extracted_subcategories = []
        extracted_dimensions = {}
        time_filter = None

        # 1. Extraction de la commune
        for city in self.cities_44:
            if city in query_lower:
                extracted_city = city.capitalize()
                break

        # 2. Extraction du HUB principal
        for hub, keywords in self.hub_keywords.items():
            if any(kw in query_lower for kw in keywords):
                extracted_hub = hub
                break

        # 3. Extraction des sous-catégories
        for subcat, keywords in self.subcategory_keywords.items():
            if any(kw in query_lower for kw in keywords):
                extracted_subcategories.append(subcat)

        # 4. Extraction des dimensions transversales
        for dim, keywords in self.transversal_keywords.items():
            if any(kw in query_lower for kw in keywords):
                extracted_dimensions[dim] = True

        # 5. Extraction temporelle
        today = datetime.now().date()
        if any(kw in query_lower for kw in self.temporal_keywords["weekend"]):
            days_until_saturday = (5 - today.weekday()) % 7
            saturday = today + timedelta(days=days_until_saturday)
            time_filter = {
                "label": "ce week-end",
                "start_date": saturday.isoformat(),
                "end_date": (saturday + timedelta(days=1)).isoformat()
            }
        elif any(kw in query_lower for kw in self.temporal_keywords["aujourd_hui"]):
            time_filter = {
                "label": "aujourd'hui",
                "start_date": today.isoformat(),
                "end_date": today.isoformat()
            }
        elif "demain" in query_lower:
            tomorrow = today + timedelta(days=1)
            time_filter = {
                "label": "demain",
                "start_date": tomorrow.isoformat(),
                "end_date": tomorrow.isoformat()
            }

        # 6. Construction des tags comportementaux préfixés (pour le profil)
        behavioral_tags = []
        hub_prefix = extracted_hub.lower() if extracted_hub else "general"
        for subcat in extracted_subcategories:
            behavioral_tags.append(f"{hub_prefix}_{subcat}")
        for dim in extracted_dimensions.keys():
            behavioral_tags.append(f"{hub_prefix}_{dim}")

        return {
            "raw_query": user_query,
            "city": extracted_city,
            "hub": extracted_hub,
            "subcategories": extracted_subcategories,
            "dimensions": extracted_dimensions,
            "behavioral_tags": behavioral_tags,
            "time_filter": time_filter
        }

if __name__ == "__main__":
    parser = IntentParser()
    
    tests = [
        "Je cherche un bon resto fast food pas cher ce soir à Nantes",
        "Un hôtel insolite et calme pour ce week-end",
        "Concert de rock animé ce week-end",
        "Un resto gastronomique chic et incontournable",
        "Escape game en famille le week-end",
    ]
    
    for query in tests:
        result = parser.parse_query(query)
        print(f"\n🔍 '{query}'")
        print(f"   Hub: {result['hub']} | Sous-cat: {result['subcategories']} | Dimensions: {list(result['dimensions'].keys())}")
        print(f"   Tags comportementaux: {result['behavioral_tags']}")
