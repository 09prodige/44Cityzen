import os
import sys
sys.path.append(os.path.abspath(os.path.dirname(__file__)))
from src.ml.recommender import load_offres_from_db, OffresRecommender

df = load_offres_from_db()
print(f"Total offres loaded: {len(df)}")
if not df.empty:
    print(df[['nom', 'type_offre', 'date_fin']].head(5))

    recommender = OffresRecommender()
    recommender.fit(df)
    res = recommender.recommend(search_query="", type_filter=None, top_n=5)
    print(f"Total recommended (empty query): {len(res)}")
else:
    print("DataFrame is empty!")
