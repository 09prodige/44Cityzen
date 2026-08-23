import pandas as pd
import numpy as np
import pickle
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import Ridge
import random

# On se place dans src/ml
base_dir = os.path.dirname(__file__)
df_offres = pd.read_csv(os.path.join(base_dir, 'offres_dataset.csv'))
df_offres['description'] = df_offres['description'].fillna('')
df_offres['categorie'] = df_offres['categorie'].fillna('')
df_offres['ville'] = df_offres['ville'].fillna('')
df_offres['type_offre'] = df_offres['type_offre'].fillna('')

n_interactions = 5000
interactions = []
for _ in range(n_interactions):
    lieu = df_offres.sample(1).iloc[0]
    user_city_match = random.choice([0, 1])
    user_tag_match = random.choice([0, 1])
    base_score = 2.0
    if user_city_match:
        base_score += 1.0
    if user_tag_match:
        base_score += 1.5
    final_score = base_score + np.random.normal(0, 0.5)
    final_score = max(1.0, min(5.0, final_score))
    interactions.append({
        'user_city_match': user_city_match,
        'user_tag_match': user_tag_match,
        'target_score': final_score,
        'content': f"{lieu['type_offre']} {lieu['categorie']} {lieu['ville']} {lieu['description']}"
    })

df_interactions = pd.DataFrame(interactions)

vectorizer = TfidfVectorizer(max_features=500, stop_words='english')
X_text = vectorizer.fit_transform(df_interactions['content']).toarray()
X_user = df_interactions[['user_city_match', 'user_tag_match']].values
X = np.hstack((X_user, X_text))
y = df_interactions['target_score'].values

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)

model = Ridge(alpha=1.0)
model.fit(X_train, y_train)

with open(os.path.join(base_dir, 'models', 'ridge_model.pkl'), 'wb') as f:
    pickle.dump(model, f)
with open(os.path.join(base_dir, 'models', 'tfidf_vectorizer.pkl'), 'wb') as f:
    pickle.dump(vectorizer, f)

print("Modèles sauvegardés dans src/ml/models/")
