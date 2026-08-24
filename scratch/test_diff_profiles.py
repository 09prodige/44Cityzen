import sys
sys.path.insert(0, '.')
import pandas as pd
import numpy as np
from src.ml.recommender import OffresRecommender

df = pd.read_csv('src/ml/offres_dataset.csv')
rec = OffresRecommender()
rec.fit(df)

# Test User 1 : Gastro
u1, _ = rec.recommend(user_tags=['gastronomie', 'restaurant', 'étoilé', 'dégustation', 'chef'], ville_filter='Nantes', top_n=3)
print('--- USER 1: GASTRO NANTES ---')
for _, r in u1.iterrows():
    print(f"  {r['nom']} ({r['ville']}) -> {r['similarity_score']:.3f}")

# Test User 2 : Rock Live
u2, _ = rec.recommend(user_tags=['rock', 'concert', 'live', 'festival', 'guitare'], ville_filter='Nantes', top_n=3)
print('\n--- USER 2: ROCK LIVE NANTES ---')
for _, r in u2.iterrows():
    print(f"  {r['nom']} ({r['ville']}) -> {r['similarity_score']:.3f}")

# Test User 3 : Famille Enfant
u3, _ = rec.recommend(user_tags=['famille', 'enfant', 'enfants', 'parc', 'ludique', 'jeune public'], ville_filter='Nantes', top_n=3)
print('\n--- USER 3: FAMILLE NANTES ---')
for _, r in u3.iterrows():
    print(f"  {r['nom']} ({r['ville']}) -> {r['similarity_score']:.3f}")
