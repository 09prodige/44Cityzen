import os
import pandas as pd
import numpy as np
import pickle
from datetime import datetime
from dotenv import load_dotenv
from supabase import create_client, Client
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

load_dotenv()

SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "")

FRENCH_STOP_WORDS = [
    "le", "la", "les", "du", "de", "des", "un", "une", "et", "en", "au", "aux", 
    "a", "pour", "par", "sur", "dans", "avec", "est", "ce", "cette", "ces", 
    "ou", "pas", "ne", "qui", "que", "quoi", "dont", "ou", "aussi", "plus", "tout", "tous"
]

def get_supabase_client() -> Client:
    return create_client(SUPABASE_URL, SUPABASE_KEY)

def load_offres_from_db() -> pd.DataFrame:
    supabase = get_supabase_client()
    response = supabase.table("offres_touristiques").select("*").execute()
    data = response.data if response.data else []
    df = pd.DataFrame(data)
    
    # Filtrage temporel : on garde tout sauf les événements passés
    if not df.empty:
        today = datetime.now().isoformat()
        
        # Conserver :
        # - Les lieux pérennes (date_fin is null)
        # - Les événements futurs (date_fin >= today)
        df_valid = df[df['date_fin'].isnull() | (df['date_fin'] >= today)]
        return df_valid.copy()
    
    return df

class OffresRecommender:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(stop_words=FRENCH_STOP_WORDS, max_features=1500)
        self.tfidf_matrix = None
        self.df = None
        self.is_supervised = False
        
        self.base_dir = os.path.dirname(__file__)
        self.model_path = os.path.join(self.base_dir, 'models', 'ridge_model.pkl')
        self.vectorizer_path = os.path.join(self.base_dir, 'models', 'tfidf_vectorizer.pkl')
        self.supervised_model = None

    def fit(self, df: pd.DataFrame):
        """
        Prépare les données. Si le modèle Ridge supervisé est trouvé, on l'utilise.
        Sinon on fait un fallback sur TF-IDF classique.
        """
        self.df = df.copy()
        self.df['content'] = (
            self.df['type_offre'].fillna('') + " " +
            self.df['nom'].fillna('') + " " +
            self.df['description'].fillna('') + " " +
            self.df['categorie'].fillna('') + " " +
            self.df['ville'].fillna('')
        )
        
        if os.path.exists(self.model_path) and os.path.exists(self.vectorizer_path):
            with open(self.model_path, 'rb') as f:
                self.supervised_model = pickle.load(f)
            with open(self.vectorizer_path, 'rb') as f:
                self.vectorizer = pickle.load(f)
            self.is_supervised = True
            
            # Pré-calculer les vecteurs TF-IDF de toute la base
            self.X_text = self.vectorizer.transform(self.df['content']).toarray()
            print(f"[OK] ML Supervisé : Modèle Ridge chargé sur {len(self.df)} offres.")
        else:
            self.tfidf_matrix = self.vectorizer.fit_transform(self.df['content'])
            print(f"[OK] Modele TF-IDF (Non-supervisé) entraine sur {len(self.df)} offres.")

    def recommend(self, search_query: str = "", user_tags: list = None, type_filter: str = None, ville_filter: str = None, top_n: int = 12, page: int = 1, sort_by: str = 'match') -> tuple[pd.DataFrame, int]:
        """
        Recherche hybride : combine la recherche texte de l'utilisateur avec son profil (tags).
        Filtre optionnel par hub (ex: 'RESTAURANT') et par ville (ex: 'Carquefou').
        Prend en charge le tri (match vs alpha) et la pagination.
        Retourne : (df_page, total_results)
        """
        if self.df is None or self.df.empty:
            return pd.DataFrame(), 0
            
        if not self.is_supervised and self.tfidf_matrix is None:
            return pd.DataFrame(), 0
            
        combined_query = search_query
        if user_tags:
            combined_query += " " + " ".join(user_tags)
            
        df_results = self.df.copy()
        
        if not combined_query.strip() and not ville_filter:
            # Sans requête et sans filtre : scores nuls, tri alphabétique
            df_results['similarity_score'] = 0.0
        else:
            if self.is_supervised:
                # ─── Features utilisateur (fidèles à la formule d'entraînement) ───
                # C ∈ {0,1} : correspondance géographique
                user_city_match = np.zeros(len(df_results))
                if ville_filter:
                    user_city_match = df_results['ville'].str.contains(
                        ville_filter, case=False, na=False
                    ).astype(int).values

                # T ∈ {0,1} : correspondance thématique (stricte si tags, permissive sinon)
                user_tag_match = np.zeros(len(df_results))
                if combined_query.strip():
                    if user_tags:
                        # ── Mode Profil : match si AU MOINS UN tag spécifique du profil
                        #    est présent dans le contenu (les tags sont des mots métier précis)
                        tags_lower = [t.lower() for t in user_tags]
                        user_tag_match = df_results['content'].apply(
                            lambda x: int(any(tag in str(x).lower() for tag in tags_lower))
                        ).values
                    else:
                        # ── Mode Recherche libre : match si un mot de la requête est présent
                        words = combined_query.lower().split()
                        user_tag_match = df_results['content'].apply(
                            lambda x: int(any(w in str(x).lower() for w in words))
                        ).values

                # ─── Score Ridge (fidèle à la formule d'entraînement) ───
                # X = [C ∈ {0,1}, T ∈ {0,1}, TF-IDF statique de l'offre]
                # Identique à la distribution d'entraînement → poids θ valides
                X_user = np.vstack((user_city_match, user_tag_match)).T
                X = np.hstack((X_user, self.X_text))

                preds = self.supervised_model.predict(X)
                ridge_scores = (preds - 1.0) / 4.0          # normalisation [0, 1]
                ridge_scores = np.clip(ridge_scores, 0, 1)

                # ─── Score cosinus sémantique (post-processing pur) ───
                # Mesure la pertinence thématique entre le profil utilisateur
                # et le contenu de chaque offre, indépendamment du modèle.
                query_vec = self.vectorizer.transform([combined_query])
                cosine_raw = cosine_similarity(query_vec, self.X_text).flatten()

                # Normalisation min-max : amplifie les écarts entre offres
                c_min, c_max = cosine_raw.min(), cosine_raw.max()
                if c_max > c_min:
                    cosine_norm = (cosine_raw - c_min) / (c_max - c_min)
                else:
                    cosine_norm = np.zeros_like(cosine_raw)

                # ─── Score hybride : 65 % Ridge + 35 % cosinus ───
                # Le Ridge capture la pertinence géographique (C) et thématique binaire (T).
                # Le cosinus sémantique différencie les offres à l'intérieur d'un même
                # groupe de score Ridge (ex : tous les événements de Nantes à C=0, T=1).
                ALPHA = 0.65  # part du modèle supervisé (géo + tag)
                BETA  = 0.35  # part sémantique (différenciation fine)
                similarity_scores = ALPHA * ridge_scores + BETA * cosine_norm
                similarity_scores = np.clip(similarity_scores, 0, 1)
                df_results['similarity_score'] = similarity_scores
            else:
                # Fallback : Calcul Non-supervisé TF-IDF (similarité cosinus pure)
                query_vec = self.vectorizer.transform([combined_query])
                similarity_scores = cosine_similarity(query_vec, self.tfidf_matrix).flatten()
                df_results['similarity_score'] = similarity_scores

        # Filtre strict sur le hub sélectionné (Categorical Filter)
        if type_filter:
            df_results = df_results[df_results['type_offre'] == type_filter]
            
        # Si on est en mode non-supervisé, on applique le bonus ville manuel
        if ville_filter and not self.is_supervised:
            is_in_city = df_results['ville'].str.contains(ville_filter, case=False, na=False)
            df_results.loc[is_in_city, 'similarity_score'] += 0.25
            df_results['similarity_score'] = df_results['similarity_score'].clip(upper=1.0)

        # Application du Tri
        if sort_by == 'alpha':
            df_results = df_results.sort_values(by='nom', ascending=True)
        else:
            # Tri par défaut (match)
            df_results = df_results.sort_values(by='similarity_score', ascending=False)
            
        total_results = len(df_results)
        
        # Pagination
        start_idx = (page - 1) * top_n
        end_idx = start_idx + top_n
        df_page = df_results.iloc[start_idx:end_idx]
        
        return df_page, total_results

if __name__ == "__main__":
    df_offres = load_offres_from_db()
    if not df_offres.empty:
        recommender = OffresRecommender()
        recommender.fit(df_offres)
        recs, total = recommender.recommend(search_query="détente", user_tags=["hôtel", "luxe", "spa"], top_n=3, page=1)
        print(f"\n--- TOP RECOMMANDATIONS (Total: {total}) ---")
        for idx, row in recs.iterrows():
            print(f"- [{row['similarity_score']:.2f}] {row['type_offre']} : {row['nom']} ({row['ville']})")
