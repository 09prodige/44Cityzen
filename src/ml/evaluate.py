"""
evaluate.py — Évaluation hors-ligne du moteur de recommandation
Mastère M1 — 44Cityzen

Calcule Precision@K, Recall@K, F1@K sur des requêtes de test définies manuellement
(ground truth expert), constitutive d'une évaluation de niveau 2 du moteur.
"""

import sys
import os
import numpy as np

# Ajouter la racine du projet au path Python
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))

from src.ml.recommender import OffresRecommender, load_offres_from_db


def evaluate_recommendation_system(k: int = 5):
    """
    Évaluation des performances du moteur de recommandation.
    
    Protocole :
    - 4 requêtes de test couvrant des catégories différentes
    - Ground truth défini par expertise métier (annotation manuelle)
    - Métriques : Precision@K, Recall@K, F1-Score@K
    
    Niveau d'évaluation : Niveau 2 (qualité des recommandations)
    Limite : Ground truth basé sur des règles catégorielles, 
             pas encore sur des interactions utilisateurs réels.
    """
    print("=" * 65)
    print("  ÉVALUATION DU MOTEUR DE RECOMMANDATION — 44Cityzen (M1)")
    print("=" * 65)
    
    print("\n[1] Chargement des offres depuis Supabase...")
    df_events = load_offres_from_db()
    
    if df_events.empty:
        print("[WARN] Base de données vide. Impossible d'évaluer le moteur.")
        return None

    print(f"    → {len(df_events)} offres chargées.")
    
    print("\n[2] Initialisation et calibration du moteur de recommandation...")
    recommender = OffresRecommender()
    recommender.fit(df_events)
    mode = "Supervisé (Ridge)" if recommender.is_supervised else "Non-supervisé (TF-IDF)"
    print(f"    → Mode : {mode}")

    # Ground truth défini par expertise métier
    # Clé : requête naturelle → catégorie qui doit apparaître dans les résultats
    test_queries = [
        {
            "query": "concert musique rock live festival",
            "relevant_keywords": ["concert", "rock", "musique", "festival", "live"],
            "description": "Recherche d'événements musicaux rock"
        },
        {
            "query": "exposition peinture art galerie musée",
            "relevant_keywords": ["musée", "exposition", "art", "galerie", "peinture", "patrimoine"],
            "description": "Recherche culturelle / musées / expositions"
        },
        {
            "query": "théâtre spectacle comédie humour scène",
            "relevant_keywords": ["théâtre", "spectacle", "humour", "comédie", "scène"],
            "description": "Recherche de spectacles vivants"
        },
        {
            "query": "restaurant gastronomique dîner chef cuisine nantes",
            "relevant_keywords": ["restaurant", "gastronomique", "cuisine", "dîner", "chef"],
            "description": "Recherche de restaurants gastronomiques"
        }
    ]

    print(f"\n[3] Évaluation sur {len(test_queries)} requêtes de test (k={k}) :")
    print("-" * 65)

    precisions, recalls, f1_scores = [], [], []

    for test in test_queries:
        query = test["query"]
        keywords = test["relevant_keywords"]

        recs, total = recommender.recommend(search_query=query, top_n=k, page=1)

        if recs.empty:
            print(f"  [!] Aucun résultat pour : '{query}'")
            continue

        # Compter les résultats pertinents parmi les K recommandations
        relevant_retrieved = 0
        for _, row in recs.iterrows():
            content = (
                str(row.get('nom', '')) + " " +
                str(row.get('description', '')) + " " +
                str(row.get('categorie', ''))
            ).lower()
            if any(kw in content for kw in keywords):
                relevant_retrieved += 1

        # Nombre total de documents pertinents dans la base
        total_relevant = 0
        for _, row in df_events.iterrows():
            content = (
                str(row.get('nom', '')) + " " +
                str(row.get('description', '')) + " " +
                str(row.get('categorie', ''))
            ).lower()
            if any(kw in content for kw in keywords):
                total_relevant += 1
        total_relevant = max(total_relevant, 1)

        precision = relevant_retrieved / k
        recall    = relevant_retrieved / total_relevant
        f1        = (2 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0.0

        precisions.append(precision)
        recalls.append(recall)
        f1_scores.append(f1)

        print(f"  Query: \"{test['description']}\"")
        print(f"    Résultats pertinents : {relevant_retrieved}/{k}")
        print(f"    Precision@{k}={precision:.2f} | Recall@{k}={recall:.4f} | F1@{k}={f1:.2f}")
        print()

    mean_p  = np.mean(precisions)  if precisions  else 0.0
    mean_r  = np.mean(recalls)     if recalls     else 0.0
    mean_f1 = np.mean(f1_scores)   if f1_scores   else 0.0

    print("=" * 65)
    print("  RÉSULTATS GLOBAUX (Niveau 2 — Qualité des recommandations)")
    print("-" * 65)
    print(f"  Mean Precision@{k} : {mean_p:.4f}")
    print(f"  Mean Recall@{k}    : {mean_r:.4f}")
    print(f"  Mean F1-Score@{k}  : {mean_f1:.4f}")
    print("=" * 65)
    print("\nNOTE MÉTHODOLOGIQUE : Le ground truth est défini par correspondance")
    print("de mots-clés (annotation experte), pas encore par interactions utilisateurs")
    print("réels. Cela constitue une limite à documenter dans le mémoire.")

    return {
        "precision_at_k": mean_p,
        "recall_at_k":    mean_r,
        "f1_score_at_k":  mean_f1,
        "k": k
    }


if __name__ == "__main__":
    results = evaluate_recommendation_system(k=5)
