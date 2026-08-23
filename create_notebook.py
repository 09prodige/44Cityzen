import json
import os

notebook = {
 "cells": [
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "# Entraînement Supervisé (Régression Ridge) - 44Cityzen\n",
    "Ce notebook permet d'entraîner le modèle de recommandation supervisé demandé dans le mémoire (algorithme de Régression Ridge, split 70/30).\n",
    "\n",
    "**Pré-requis** : Uploadez le fichier `offres_dataset.csv` dans le dossier de ce Colab."
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "import pandas as pd\n",
    "import numpy as np\n",
    "import pickle\n",
    "from sklearn.feature_extraction.text import TfidfVectorizer\n",
    "from sklearn.model_selection import train_test_split\n",
    "from sklearn.linear_model import Ridge\n",
    "from sklearn.metrics import mean_squared_error, r2_score\n",
    "import random\n",
    "\n",
    "print(\"Librairies chargées avec succès.\")"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## 1. Chargement des données"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "df_offres = pd.read_csv('offres_dataset.csv')\n",
    "df_offres['description'] = df_offres['description'].fillna('')\n",
    "df_offres['categorie'] = df_offres['categorie'].fillna('')\n",
    "df_offres['ville'] = df_offres['ville'].fillna('')\n",
    "df_offres['type_offre'] = df_offres['type_offre'].fillna('')\n",
    "\n",
    "print(f\"Données chargées : {len(df_offres)} lieux/événements.\")"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## 2. Génération du jeu de données d'entraînement (Cold-Start)\n",
    "Puisque nous n'avons pas d'historique de clics, nous générons 5000 interactions simulées pour entraîner le modèle."
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "n_interactions = 5000\n",
    "interactions = []\n",
    "\n",
    "for _ in range(n_interactions):\n",
    "    # On choisit un lieu au hasard\n",
    "    lieu = df_offres.sample(1).iloc[0]\n",
    "    \n",
    "    # On génère un profil utilisateur aléatoire\n",
    "    user_city_match = random.choice([0, 1]) # 1 si l'utilisateur habite la même ville\n",
    "    user_tag_match = random.choice([0, 1])  # 1 si l'utilisateur a tagué cette catégorie\n",
    "    \n",
    "    # L'affinité (note de 1 à 5) dépend de ces facteurs + un peu de bruit (bruit = comportement humain aléatoire)\n",
    "    base_score = 2.0\n",
    "    if user_city_match:\n",
    "        base_score += 1.0\n",
    "    if user_tag_match:\n",
    "        base_score += 1.5\n",
    "        \n",
    "    # Bruit gaussien\n",
    "    final_score = base_score + np.random.normal(0, 0.5)\n",
    "    final_score = max(1.0, min(5.0, final_score)) # Borner entre 1 et 5\n",
    "    \n",
    "    interactions.append({\n",
    "        'lieu_id': lieu['id'],\n",
    "        'user_city_match': user_city_match,\n",
    "        'user_tag_match': user_tag_match,\n",
    "        'target_score': final_score,\n",
    "        'content': f\"{lieu['type_offre']} {lieu['categorie']} {lieu['ville']} {lieu['description']}\"\n",
    "    })\n",
    "\n",
    "df_interactions = pd.DataFrame(interactions)\n",
    "print(df_interactions.head())"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## 3. Préparation des Features (TF-IDF) et Split 70/30"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "vectorizer = TfidfVectorizer(max_features=500, stop_words='english')\n",
    "X_text = vectorizer.fit_transform(df_interactions['content']).toarray()\n",
    "\n",
    "# On combine le NLP avec les features utilisateurs\n",
    "X_user = df_interactions[['user_city_match', 'user_tag_match']].values\n",
    "X = np.hstack((X_user, X_text))\n",
    "y = df_interactions['target_score'].values\n",
    "\n",
    "# SPLIT 70% TRAIN / 30% TEST (Conformément au mémoire)\n",
    "X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)\n",
    "\n",
    "print(f\"Taille du jeu d'entraînement (70%) : {X_train.shape[0]}\")\n",
    "print(f\"Taille du jeu de test (30%)      : {X_test.shape[0]}\")"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## 4. Entraînement du modèle Supervisé (Régression Ridge)"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "model = Ridge(alpha=1.0)\n",
    "model.fit(X_train, y_train)\n",
    "\n",
    "print(\"Modèle Ridge entraîné avec succès !\")"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## 5. Évaluation du modèle"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "y_pred = model.predict(X_test)\n",
    "\n",
    "mse = mean_squared_error(y_test, y_pred)\n",
    "rmse = np.sqrt(mse)\n",
    "r2 = r2_score(y_test, y_pred)\n",
    "\n",
    "print(f\"Erreur Quadratique Moyenne (MSE) : {mse:.4f}\")\n",
    "print(f\"Racine EQM (RMSE)               : {rmse:.4f}\")\n",
    "print(f\"Score R2 (Explication variance)  : {r2:.4f}\")"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## 6. Export du modèle pour le backend"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "with open('ridge_model.pkl', 'wb') as f:\n",
    "    pickle.dump(model, f)\n",
    "\n",
    "with open('tfidf_vectorizer.pkl', 'wb') as f:\n",
    "    pickle.dump(vectorizer, f)\n",
    "\n",
    "print(\"Les fichiers 'ridge_model.pkl' et 'tfidf_vectorizer.pkl' ont été générés. Vous pouvez les télécharger et les placer dans 'src/ml/models/' de votre projet local.\")"
   ]
  }
 ],
 "metadata": {
  "kernelspec": {
   "display_name": "Python 3",
   "language": "python",
   "name": "python3"
  },
  "language_info": {
   "name": "python",
   "version": "3.10.12"
  }
 },
 "nbformat": 4,
 "nbformat_minor": 4
}

out_path = os.path.join(os.path.dirname(__file__), "src", "ml", "Colab_Training_Ridge.ipynb")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(notebook, f, indent=1)
print(f"Notebook created at {out_path}")
