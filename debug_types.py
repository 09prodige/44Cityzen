import os
import sys
sys.path.append(os.path.abspath(os.path.dirname(__file__)))
from src.ml.recommender import load_offres_from_db

df = load_offres_from_db()
print(df['type_offre'].value_counts())
