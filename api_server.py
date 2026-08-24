import os
import json
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse
from src.ml.recommender import OffresRecommender, load_offres_from_db
from src.nlp.intent_parser import IntentParser
from src.ml.user_profiler import compute_psychological_portrait, save_user_profile
from dotenv import load_dotenv

load_dotenv()
# Render injecte la variable PORT automatiquement (en prod)
# En local, on garde 5000 par défaut
PORT = int(os.environ.get('PORT', 5000))

# Initialisation du client Groq pour l'IA générative (LLM)
GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
groq_client = None
if GROQ_API_KEY:
    try:
        from groq import Groq
        groq_client = Groq(api_key=GROQ_API_KEY)
    except ImportError:
        print("[WARN] Librairie 'groq' non installee.")

def compute_user_tags(user_data: dict) -> list:
    """Génère une liste enrichie de mots-clés/tags basée sur l'ensemble du profil utilisateur."""
    tags = list(user_data.get('tags_preferences') or [])
    
    # 1. Situation familiale
    sit = user_data.get('situation_familiale', '')
    if sit == 'parent':
        tags.extend(['famille', 'enfant', 'enfants', 'parc', 'ludique', 'jeune public', 'animaux', 'balade'])
    elif sit == 'couple':
        tags.extend(['romantique', 'dîner', 'intimiste', 'calme', 'balade', 'vue', 'restaurant'])
    elif sit == 'amis':
        tags.extend(['amis', 'bar', 'fête', 'soirée', 'escape game', 'ambiance', 'bière', 'concert', 'match'])
    elif sit == 'solo':
        tags.extend(['culture', 'musée', 'calme', 'lecture', 'solo', 'exposition'])

    # 2. Budget
    budget = user_data.get('budget_sortie', '')
    if budget == 'petit_budget':
        tags.extend(['gratuit', 'économique', 'pas cher', 'parc', 'balade', 'nature', 'plein air'])
    elif budget == 'luxe':
        tags.extend(['gastronomique', 'étoilé', 'luxe', 'prestige', 'spa', 'palace', 'confort', 'haut de gamme', 'vin'])
    elif budget == 'confort':
        tags.extend(['restaurant', 'hôtel', 'confort', 'qualité'])
    elif budget == 'intermediaire':
        tags.extend(['bistrot', 'brasserie', 'terroir', 'convivial'])

    # 3. Mobilité
    transport = user_data.get('moyen_transport', '')
    if transport == 'velo':
        tags.extend(['vélo', 'balade', 'nature', 'plein air', 'parc', 'piste cyclable'])
    elif transport == 'marche':
        tags.extend(['piéton', 'balade', 'promenade', 'centre-ville'])

    # 4. Sport / Plein air
    if user_data.get('pratique_sport'):
        tags.extend(['sport', 'randonnée', 'nautique', 'paddle', 'canoë', 'vélo', 'plein air', 'activité'])

    # 5. Animaux
    if user_data.get('animaux_compagnie'):
        tags.extend(['nature', 'parc', 'forêt', 'plein air'])

    # 6. PMR
    if user_data.get('besoin_pmr'):
        tags.extend(['accessible', 'pmr'])

    # 7. Régimes alimentaires
    regimes = user_data.get('regimes_alimentaires') or []
    for r in regimes:
        if r == 'vegetarien': tags.extend(['végétarien', 'salade', 'légumes', 'bio'])
        elif r == 'vegan': tags.extend(['vegan', 'végétal', 'bio'])
        elif r == 'sans_gluten': tags.extend(['sans gluten', 'bio'])
        elif r == 'halal': tags.extend(['halal'])

    # 8. Centres d'intérêt ou portrait psy
    portrait = user_data.get('portrait_psy', '')
    if 'Gourmet' in portrait: tags.extend(['gastronomie', 'restaurant', 'dégustation', 'chef'])
    elif 'Cultivé' in portrait: tags.extend(['musée', 'château', 'histoire', 'culture', 'patrimoine', 'art'])
    elif 'Noctambule' in portrait: tags.extend(['concert', 'rock', 'électro', 'festival', 'nuit', 'soirée'])
    elif 'Plein Air' in portrait: tags.extend(['nature', 'parc', 'nautique', 'balade', 'loisir'])

    return list(dict.fromkeys(tags))

class APIHandler(BaseHTTPRequestHandler):
    def _set_headers(self, status=200):
        self.send_response(status)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_OPTIONS(self):
        self._set_headers(200)

    def do_GET(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        query = parse_qs(parsed_path.query)

        if path == '/api/offres':
            df = load_offres_from_db()
            records = df.to_dict(orient='records') if not df.empty else []
            self._set_headers(200)
            self.wfile.write(json.dumps({"status": "success", "count": len(records), "data": records}).encode('utf-8'))
        
        elif path == '/api/nlp':
            q_text = query.get('q', [''])[0]
            parser = IntentParser()
            result = parser.parse_query(q_text)
            self._set_headers(200)
            self.wfile.write(json.dumps({"status": "success", "intent": result}).encode('utf-8'))
            
        elif path == '/api/programme':
            email = query.get('email', [''])[0]
            if not email:
                self._set_headers(400)
                self.wfile.write(json.dumps({"error": "email requis"}).encode('utf-8'))
                return
            try:
                from supabase import create_client
                sb = create_client(os.environ.get("SUPABASE_URL",""), os.environ.get("SUPABASE_KEY",""))
                res = sb.table("programme_visites").select("*").eq("user_email", email).order("added_at", desc=True).execute()
                self._set_headers(200)
                self.wfile.write(json.dumps({"status": "success", "items": res.data or []}).encode('utf-8'))
            except Exception as e:
                self._set_headers(500)
                self.wfile.write(json.dumps({"error": f"Erreur serveur: {e}"}).encode('utf-8'))

        else:
            self._set_headers(404)
            self.wfile.write(json.dumps({"error": "Endpoint introuvable"}).encode('utf-8'))

    def do_POST(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length)
        
        try:
            body = json.loads(post_data.decode('utf-8')) if post_data else {}
        except Exception:
            body = {}

        if path == '/api/recommend':
            # Endpoint pour la Grille/Hub (navigation classique)
            q_text = body.get('query', '')
            user_tags = body.get('user_tags', [])
            type_filter = body.get('type_filter', None)
            ville_filter = body.get('ville', None)
            top_n = body.get('top_n', 12)
            page = body.get('page', 1)
            sort_by = body.get('sort_by', 'match')
            
            df = load_offres_from_db()
            total = 0
            if not df.empty:
                recommender = OffresRecommender()
                recommender.fit(df)
                recs, total = recommender.recommend(search_query=q_text, user_tags=user_tags, type_filter=type_filter, ville_filter=ville_filter, top_n=top_n, page=page, sort_by=sort_by)
                records = recs.fillna('').to_dict(orient='records')
            else:
                records = []
            
            import math
            total_pages = math.ceil(total / top_n) if total > 0 else 1

            self._set_headers(200)
            self.wfile.write(json.dumps({
                "status": "success", 
                "recommendations": records,
                "total": total,
                "page": page,
                "total_pages": total_pages
            }).encode('utf-8'))

        elif path == '/api/chat':
            # Endpoint pour le Chat IA (RAG)
            message = body.get('message', '')
            user_tags = body.get('user_tags', [])
            user_email = body.get('email', None)
            
            # 1. Analyse de l'intention (NLP + Dimensions Transversales)
            parser = IntentParser()
            intent = parser.parse_query(message)
            detected_hub = intent.get('hub')
            behavioral_tags = intent.get('behavioral_tags', [])
            subcategories = intent.get('subcategories', [])
            
            # Dictionnaire de synonymes FR pour enrichir la requête TF-IDF
            # (les données sources utilisent le français officiel, pas l'argot)
            SUBCAT_FR_SYNONYMS = {
                'rapide': 'restauration rapide snack fast food sandwicherie takeaway',
                'gastro': 'gastronomique étoilé haute cuisine dégustation gourmet',
                'brasserie': 'brasserie bistrot cuisine traditionnelle terrasse',
                'luxe_hotel': 'hôtel luxe palace spa bien-être piscine prestige',
                'insolite': 'hébergement insolite cabane atypique original',
                'economique': 'auberge jeunesse chambre économique hôtel pas cher',
                'histoire': 'patrimoine historique château médiéval monument',
                'art_visuel': 'musée art contemporain peinture galerie exposition',
                'spectacle_vivant': 'théâtre spectacle comédie scène artistique',
                'musique_event': 'concert festival musique live scène artistique',
                'nocturne': 'soirée nuit club discothèque bar nocturne',
                'sportif_event': 'match sportif stade compétition équipe',
                'nature_loisir': 'balade nature parc jardin promenade plein air',
                'nautique': 'activité nautique canoë kayak paddle rivière',
                'ludique': 'escape game jeu loisir divertissement animation'
            }
            
            # Construire une requête enrichie avec les synonymes français
            enriched_query = message
            for subcat in subcategories:
                if subcat in SUBCAT_FR_SYNONYMS:
                    enriched_query += ' ' + SUBCAT_FR_SYNONYMS[subcat]
            
            # 2. Retrieval (Recherche sémantique + Profil enrichi)
            df = load_offres_from_db()
            records = []
            if not df.empty:
                recommender = OffresRecommender()
                recommender.fit(df)
                city_extracted = intent.get('city') or intent.get('ville')
                enriched_tags = list(set(user_tags + ([city_extracted] if city_extracted else [])))
                recs, total = recommender.recommend(
                    search_query=enriched_query, 
                    user_tags=enriched_tags, 
                    type_filter=detected_hub, 
                    ville_filter=city_extracted,
                    top_n=8, 
                    page=1, 
                    sort_by='match'
                )
                records = recs.fillna('').to_dict(orient='records')
            
            # 3. Enregistrement des tags comportementaux en temps réel (Apprentissage)
            if user_email and behavioral_tags:
                try:
                    from supabase import create_client
                    sb = create_client(os.environ.get("SUPABASE_URL",""), os.environ.get("SUPABASE_KEY",""))
                    # Récupérer le profil actuel
                    existing = sb.table("utilisateurs").select("tags_preferences").eq("email", user_email).execute()
                    if existing.data:
                        current_tags = existing.data[0].get("tags_preferences") or []
                        new_tags = list(set(current_tags + behavioral_tags))
                        sb.table("utilisateurs").update({"tags_preferences": new_tags}).eq("email", user_email).execute()
                        print(f"[LEARN] Profil {user_email} enrichi avec: {behavioral_tags}")
                    # Historique du chat
                    sb.table("historique_chat").insert({
                        "message": message,
                        "hub_detecte": detected_hub,
                        "tags_extraits": behavioral_tags
                    }).execute()
                except Exception as e:
                    print(f"[INFO] Enregistrement profil ignoré: {e}")
            
            # 4. Augmented Generation avec le LLM
            llm_reply = "Je n'ai pas pu générer de réponse (Clé API Groq manquante)."
            if groq_client and records:
                context_parts = []
                for r in records[:5]:
                    part = f"- {r['nom']} ({r['categorie']}) à {r['ville']}"
                    if r.get('horaires_ouverture'):
                        part += f" | Horaires: {r['horaires_ouverture']}"
                    if r.get('telephone'):
                        part += f" | Tél: {r['telephone']}"
                    if r.get('site_web'):
                        part += f" | Site: {r['site_web']}"
                    if r.get('description'):
                        part += f" | Info: {r['description'][:150]}"
                    context_parts.append(part)
                
                context_lieux = "\n".join(context_parts)
                system_prompt = (
                    "Tu es Cityzy, le chatbot assistant amical de l'application 44Cityzen (Nantes & Pays de la Loire). "
                    "Tu tutoies l'utilisateur. Tu réponds de manière naturelle, concise et amicale (2 à 3 phrases max). "
                    "Utilise les informations suivantes pour répondre précisément à la question de l'utilisateur :\n"
                    f"{context_lieux}\n\n"
                    "Si la question concerne les horaires ou infos d'un lieu présent dans la liste, indique-les clairement. Mentionne les noms des lieux en MAJUSCULES."
                )
                
                try:
                    chat_completion = groq_client.chat.completions.create(
                        messages=[
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": message}
                        ],
                        model="groq/compound-mini",
                        temperature=0.6,
                        max_tokens=350
                    )
                    raw_reply = chat_completion.choices[0].message.content or ""
                    if "<think>" in raw_reply and "</think>" in raw_reply:
                        llm_reply = raw_reply.split("</think>")[-1].strip()
                    elif "<think>" in raw_reply:
                        llm_reply = raw_reply.split("<think>")[0].strip()
                    else:
                        llm_reply = raw_reply.strip()
                    
                    if not llm_reply:
                        llm_reply = "Voici les meilleures options que j'ai trouvées pour toi !"
                except Exception as e:
                    llm_reply = f"Erreur LLM: {e}"

            self._set_headers(200)
            self.wfile.write(json.dumps({
                "status": "success", 
                "reply": llm_reply,
                "recommendations": records,
                "detected_hub": detected_hub,
                "behavioral_tags": behavioral_tags
            }).encode('utf-8'))

        elif path == '/api/register':
            email = body.get('email')
            password = body.get('password') # Simulation (pas de vrai auth Supabase pour l'instant)
            nom = body.get('nom')
            
            if not email or not nom:
                self._set_headers(400)
                self.wfile.write(json.dumps({"error": "Email et nom requis"}).encode('utf-8'))
                return
                
            try:
                from supabase import create_client
                sb = create_client(os.environ.get("SUPABASE_URL",""), os.environ.get("SUPABASE_KEY",""))
                
                # Check si email existe
                existing = sb.table("utilisateurs").select("id").eq("email", email).execute()
                if existing.data:
                    self._set_headers(400)
                    self.wfile.write(json.dumps({"error": "Cet email est déjà utilisé"}).encode('utf-8'))
                    return
                
                # Créer le profil
                user_data = {
                    "email": email,
                    "nom": nom,
                    "age": body.get('age', 25),
                    "ville_residence": body.get('ville_residence'),
                    "profession": body.get('profession'),
                    "moyen_transport": body.get('moyen_transport'),
                    "situation_familiale": body.get('situation_familiale'),
                    "budget_sortie": body.get('budget_sortie'),
                    "regimes_alimentaires": body.get('regimes_alimentaires', []),
                    "besoin_pmr": body.get('besoin_pmr', False),
                    "animaux_compagnie": body.get('animaux_compagnie', False),
                    "pratique_sport": body.get('pratique_sport', False),
                    "rythme_vie": body.get('rythme_vie'),
                    "tags_preferences": compute_user_tags(body)
                }
                
                res = sb.table("utilisateurs").insert(user_data).execute()
                saved_user = res.data[0] if res.data else user_data
                saved_user["tags_preferences"] = compute_user_tags(saved_user)
                
                self._set_headers(200)
                self.wfile.write(json.dumps({"status": "success", "user": saved_user}).encode('utf-8'))
            except Exception as e:
                self._set_headers(500)
                self.wfile.write(json.dumps({"error": f"Erreur serveur: {e}"}).encode('utf-8'))

        elif path == '/api/login':
            email = body.get('email')
            
            if not email:
                self._set_headers(400)
                self.wfile.write(json.dumps({"error": "Email requis"}).encode('utf-8'))
                return
                
            try:
                from supabase import create_client
                sb = create_client(os.environ.get("SUPABASE_URL",""), os.environ.get("SUPABASE_KEY",""))
                
                # Check si email existe
                existing = sb.table("utilisateurs").select("*").eq("email", email).execute()
                if not existing.data:
                    self._set_headers(404)
                    self.wfile.write(json.dumps({"error": "Aucun compte trouvé avec cet email"}).encode('utf-8'))
                    return
                
                user_obj = existing.data[0]
                # S'assurer que les tags_preferences sont calculés
                computed_tags = compute_user_tags(user_obj)
                user_obj["tags_preferences"] = list(set((user_obj.get("tags_preferences") or []) + computed_tags))
                
                self._set_headers(200)
                self.wfile.write(json.dumps({"status": "success", "user": user_obj}).encode('utf-8'))
            except Exception as e:
                self._set_headers(500)
                self.wfile.write(json.dumps({"error": f"Erreur serveur: {e}"}).encode('utf-8'))

        elif path == '/api/profile/update':
            email = body.get('email')
            if not email:
                self._set_headers(400)
                self.wfile.write(json.dumps({"error": "Email requis"}).encode('utf-8'))
                return
                
            update_data = {k: v for k, v in body.items() if k != 'email'}
            # Calculer les tags enrichis automatiquement
            update_data["tags_preferences"] = compute_user_tags(body)
            
            try:
                from supabase import create_client
                sb = create_client(os.environ.get("SUPABASE_URL",""), os.environ.get("SUPABASE_KEY",""))
                
                res = sb.table("utilisateurs").update(update_data).eq("email", email).execute()
                if not res.data:
                    # En fallback, renvoyer l'objet mis à jour
                    self._set_headers(200)
                    self.wfile.write(json.dumps({"status": "success", "user": {**body, **update_data}}).encode('utf-8'))
                    return
                    
                saved_user = res.data[0]
                saved_user["tags_preferences"] = compute_user_tags(saved_user)
                self._set_headers(200)
                self.wfile.write(json.dumps({"status": "success", "user": saved_user}).encode('utf-8'))
            except Exception as e:
                self._set_headers(500)
                self.wfile.write(json.dumps({"error": f"Erreur serveur: {e}"}).encode('utf-8'))

        elif path == '/api/profile':
            # Endpoint original de l'onboarding psy
            email = body.get('email', 'user@44cityzen.fr')
            nom = body.get('nom', 'Citoyen')
            age = body.get('age', 25)
            liked_cards = body.get('liked_cards', [])
            profile = save_user_profile(email, nom, age, liked_cards)
            self._set_headers(200)
            self.wfile.write(json.dumps({"status": "success", "profile": profile}).encode('utf-8'))

        elif path == '/api/programme/add':
            # Ajouter un item au programme de l'utilisateur
            email = body.get('email')
            if not email:
                self._set_headers(400)
                self.wfile.write(json.dumps({"error": "Email requis"}).encode('utf-8'))
                return
            try:
                from supabase import create_client
                sb = create_client(os.environ.get("SUPABASE_URL",""), os.environ.get("SUPABASE_KEY",""))
                entry = {
                    "user_email":  email,
                    "nom":         body.get("nom", ""),
                    "type_offre":  body.get("type_offre", ""),
                    "categorie":   body.get("categorie", ""),
                    "ville":       body.get("ville", ""),
                    "adresse":     body.get("adresse", ""),
                    "lien_image":  body.get("lien_image", ""),
                    "description": body.get("description", ""),
                    "telephone":   body.get("telephone", ""),
                    "site_web":    body.get("site_web", ""),
                    "date_visite": body.get("date_visite") or None,
                    "note":        body.get("note", ""),
                    "done":        False,
                }
                res = sb.table("programme_visites").insert(entry).execute()
                self._set_headers(200)
                self.wfile.write(json.dumps({"status": "success", "item": res.data[0] if res.data else entry}).encode('utf-8'))
            except Exception as e:
                self._set_headers(500)
                self.wfile.write(json.dumps({"error": f"Erreur serveur: {e}"}).encode('utf-8'))

        elif path == '/api/programme/update':
            # Modifier un item (done toggle ou suppression)
            item_id = body.get('id')
            action  = body.get('action', 'toggle')  # 'toggle' | 'delete'
            if not item_id:
                self._set_headers(400)
                self.wfile.write(json.dumps({"error": "id requis"}).encode('utf-8'))
                return
            try:
                from supabase import create_client
                sb = create_client(os.environ.get("SUPABASE_URL",""), os.environ.get("SUPABASE_KEY",""))
                if action == 'delete':
                    sb.table("programme_visites").delete().eq("id", item_id).execute()
                    self._set_headers(200)
                    self.wfile.write(json.dumps({"status": "deleted"}).encode('utf-8'))
                else:
                    done_val = body.get("done", False)
                    res = sb.table("programme_visites").update({"done": done_val}).eq("id", item_id).execute()
                    self._set_headers(200)
                    self.wfile.write(json.dumps({"status": "updated", "item": res.data[0] if res.data else {}}).encode('utf-8'))
            except Exception as e:
                self._set_headers(500)
                self.wfile.write(json.dumps({"error": f"Erreur serveur: {e}"}).encode('utf-8'))

        else:
            self._set_headers(404)
            self.wfile.write(json.dumps({"error": "Endpoint POST introuvable"}).encode('utf-8'))

def run_server():
    # Bind sur 0.0.0.0 pour que Render puisse router le trafic entrant
    server_address = ('0.0.0.0', PORT)
    httpd = HTTPServer(server_address, APIHandler)
    print(f"[SERVER] Serveur API Python 44Cityzen lancé sur le port {PORT}...")
    httpd.serve_forever()

if __name__ == '__main__':
    run_server()
