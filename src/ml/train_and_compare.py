"""
train_and_compare.py — Script d'entraînement et de comparaison scientifique
Mastère M1 — 44Cityzen

Ce script implémente un protocole expérimental rigoureux :
1. Génération documentée des interactions synthétiques
2. Split train/test UNIQUE et PARTAGÉ entre les deux modèles
3. TF-IDF fit UNIQUEMENT sur le train (pas de fuite de données vers le test)
4. Entraînement de Ridge et MLP sur le MÊME train set
5. Évaluation des deux modèles sur le MÊME test set
6. Comparaison scientifique et génération des graphiques
7. Sauvegarde des métriques pour le Dashboard et le mémoire
"""

import pandas as pd
import numpy as np
import pickle
import os
import json
import random
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend for saving figures
import matplotlib.pyplot as plt

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import Ridge
from sklearn.neural_network import MLPRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# ─────────────────────────────────────────────────────────────
# ÉTAPE 1 : Chargement des données sources RÉELLES
# Source : Open Data Nantes Métropole via Supabase ETL
# ─────────────────────────────────────────────────────────────
def load_real_offers():
    base_dir = os.path.dirname(__file__)
    df = pd.read_csv(os.path.join(base_dir, 'offres_dataset.csv'))
    df['description'] = df['description'].fillna('')
    df['categorie']   = df['categorie'].fillna('')
    df['ville']       = df['ville'].fillna('')
    df['type_offre']  = df['type_offre'].fillna('')
    print(f"[1] Données réelles chargées : {len(df)} offres, {df.shape[1]} colonnes")
    return df, base_dir


# ─────────────────────────────────────────────────────────────
# ÉTAPE 2 : Génération des interactions synthétiques
#
# LIMITE MÉTHODOLOGIQUE (documentée) :
# En l'absence d'historique d'interactions utilisateurs réels,
# nous simulons des comportements via des règles métier.
# Chaque "interaction" combine :
#   - user_city_match : l'utilisateur est-il dans la même ville ?
#   - user_tag_match  : ses préférences correspondent-elles à l'offre ?
# Le score Y est généré par ces règles + bruit gaussien.
# Le modèle apprend donc à reproduire ces règles, ce qui constitue
# une preuve de faisabilité méthodologique.
# ─────────────────────────────────────────────────────────────
def generate_synthetic_interactions(df_offres, n=8000, seed=42):
    random.seed(seed)
    np.random.seed(seed)
    interactions = []
    
    for _ in range(n):
        offre = df_offres.sample(1).iloc[0]
        
        # Signaux utilisateur (simulés)
        user_city_match = random.choice([0, 1])
        user_tag_match  = random.choice([0, 1])
        
        # Score Y = règle métier + bruit gaussien
        base_score = 2.0
        if user_city_match: base_score += 1.0
        if user_tag_match:  base_score += 1.5
        score = base_score + np.random.normal(0, 0.5)
        score = max(1.0, min(5.0, score))
        
        interactions.append({
            'user_city_match': user_city_match,
            'user_tag_match':  user_tag_match,
            'target_score':    score,
            'content': f"{offre['type_offre']} {offre['categorie']} {offre['ville']} {offre['description']}"
        })
    
    df = pd.DataFrame(interactions)
    print(f"[2] {n} interactions synthétiques générées (seed={seed}, règles documentées)")
    return df


# ─────────────────────────────────────────────────────────────
# ÉTAPE 3 : Vectorisation et Split — Protocole sans fuite
#
# ATTENTION À LA FUITE DE DONNÉES :
# Le TF-IDF est fit_transform sur le TRAIN uniquement,
# puis transform() sur le TEST.
# Ainsi le vectoriseur n'a jamais vu le jeu de test.
# ─────────────────────────────────────────────────────────────
def build_features_no_leak(df, test_size=0.30, n_features=1000):
    X_user = df[['user_city_match', 'user_tag_match']].values
    y      = df['target_score'].values
    texts  = df['content'].tolist()
    
    # Split des indices (stratification non applicable en régression, on utilise random_state)
    idx = np.arange(len(df))
    train_idx, test_idx = train_test_split(idx, test_size=test_size, random_state=42)
    
    train_texts = [texts[i] for i in train_idx]
    test_texts  = [texts[i] for i in test_idx]
    
    # TF-IDF : fit sur TRAIN uniquement ✓
    vectorizer = TfidfVectorizer(max_features=n_features, stop_words='english')
    X_text_train = vectorizer.fit_transform(train_texts).toarray()
    X_text_test  = vectorizer.transform(test_texts).toarray()   # transform seulement ✓
    
    X_train = np.hstack((X_user[train_idx], X_text_train))
    X_test  = np.hstack((X_user[test_idx],  X_text_test))
    y_train = y[train_idx]
    y_test  = y[test_idx]
    
    print(f"[3] Split 70/30 -> Train: {len(train_idx)} | Test: {len(test_idx)}")
    print(f"    TF-IDF fit sur TRAIN uniquement (pas de fuite vers le test) OK")
    print(f"    Shape X_train: {X_train.shape}, X_test: {X_test.shape}")
    
    return X_train, X_test, y_train, y_test, vectorizer


# ─────────────────────────────────────────────────────────────
# ÉTAPE 4A : Modèle A — Ridge Regression (ML Supervisé)
# ─────────────────────────────────────────────────────────────
def train_ridge(X_train, y_train):
    print("\n[4A] Entraînement Ridge Regression (alpha=1.0, régularisation L2)...")
    model = Ridge(alpha=1.0)
    model.fit(X_train, y_train)
    return model


# ─────────────────────────────────────────────────────────────
# ÉTAPE 4B : Modèle B — Deep Learning MLPRegressor
# Architecture : Input(1002) → 128 ReLU → 64 ReLU → 32 ReLU → 1
# ─────────────────────────────────────────────────────────────
def train_mlp(X_train, y_train):
    print("\n[4B] Entraînement Deep Learning (MLPRegressor)...")
    print("     Architecture : Input → 128 ReLU → 64 ReLU → 32 ReLU → 1")
    model = MLPRegressor(
        hidden_layer_sizes=(128, 64, 32),
        activation='relu',
        solver='adam',
        max_iter=50,
        early_stopping=True,
        validation_fraction=0.2,
        n_iter_no_change=10,
        random_state=42,
        verbose=True
    )
    model.fit(X_train, y_train)
    return model


# ─────────────────────────────────────────────────────────────
# ÉTAPE 5 : Évaluation sur LE MÊME test set
# ─────────────────────────────────────────────────────────────
def evaluate_model(model, X_test, y_test, name):
    y_pred = model.predict(X_test)
    mae  = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    r2   = r2_score(y_test, y_pred)
    print(f"  [{name}] MAE={mae:.4f} | RMSE={rmse:.4f} | R²={r2:.4f}")
    return {'mae': mae, 'rmse': rmse, 'r2': r2, 'y_pred': y_pred}


# ─────────────────────────────────────────────────────────────
# ÉTAPE 6 : Génération des graphiques
# ─────────────────────────────────────────────────────────────
def generate_plots(y_test, ridge_res, mlp_res, mlp_model, models_dir):
    fig, axes = plt.subplots(2, 2, figsize=(14, 10))
    fig.suptitle("Comparaison Ridge vs Deep Learning (MLPRegressor)\n44Cityzen — Mémoire M1", 
                 fontsize=14, fontweight='bold')

    # 1. Predicted vs Actual — Ridge
    axes[0,0].scatter(y_test, ridge_res['y_pred'], alpha=0.3, color='#008A3B', s=10)
    mn, mx = y_test.min(), y_test.max()
    axes[0,0].plot([mn, mx], [mn, mx], 'r--', lw=1, label='Idéal')
    axes[0,0].set_title(f"Ridge — Prédit vs Réel\nR²={ridge_res['r2']:.3f}, MAE={ridge_res['mae']:.3f}")
    axes[0,0].set_xlabel("Score réel"); axes[0,0].set_ylabel("Score prédit")
    axes[0,0].legend()

    # 2. Predicted vs Actual — MLP
    axes[0,1].scatter(y_test, mlp_res['y_pred'], alpha=0.3, color='#FFD100', s=10)
    axes[0,1].plot([mn, mx], [mn, mx], 'r--', lw=1, label='Idéal')
    axes[0,1].set_title(f"MLP — Prédit vs Réel\nR²={mlp_res['r2']:.3f}, MAE={mlp_res['mae']:.3f}")
    axes[0,1].set_xlabel("Score réel"); axes[0,1].set_ylabel("Score prédit")
    axes[0,1].legend()

    # 3. Distribution des erreurs (résidus)
    ridge_err = ridge_res['y_pred'] - y_test
    mlp_err   = mlp_res['y_pred']   - y_test
    axes[1,0].hist(ridge_err, bins=50, alpha=0.6, color='#008A3B', label='Ridge')
    axes[1,0].hist(mlp_err,   bins=50, alpha=0.6, color='#FFD100', label='MLP')
    axes[1,0].axvline(0, color='red', linestyle='--', lw=1)
    axes[1,0].set_title("Distribution des erreurs (résidus)")
    axes[1,0].set_xlabel("Erreur (Prédit − Réel)"); axes[1,0].set_ylabel("Fréquence")
    axes[1,0].legend()

    # 4. Courbe d'apprentissage MLP
    if hasattr(mlp_model, 'loss_curve_'):
        axes[1,1].plot(mlp_model.loss_curve_, color='#008A3B', lw=2, label='Train Loss (MSE)')
        if hasattr(mlp_model, 'validation_scores_'):
            # Convertir scores R² en "perte" pour la lisibilité
            val_loss = [1 - s for s in mlp_model.validation_scores_]
            axes[1,1].plot(val_loss, color='#FFD100', lw=2, linestyle='--', label='Val Loss (1-R²)')
        axes[1,1].set_title("Courbe d'apprentissage MLP (Early Stopping)")
        axes[1,1].set_xlabel("Epochs"); axes[1,1].set_ylabel("Loss (MSE)")
        axes[1,1].legend()
        n_stopped = len(mlp_model.loss_curve_)
        axes[1,1].axvline(n_stopped - 1, color='red', linestyle=':', lw=1, label=f'Arrêt epoch {n_stopped}')

    plt.tight_layout()
    plot_path = os.path.join(models_dir, 'comparison_ridge_vs_mlp.png')
    plt.savefig(plot_path, dpi=150, bbox_inches='tight')
    plt.close()
    print(f"\n[6] Graphiques sauvegardés : {plot_path}")
    return plot_path


# ─────────────────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────────────────
def main():
    print("=" * 60)
    print("  PROTOCOLE D'ENTRAÎNEMENT & COMPARAISON — 44Cityzen")
    print("=" * 60)
    
    df_offres, base_dir = load_real_offers()
    models_dir = os.path.join(base_dir, 'models')
    os.makedirs(models_dir, exist_ok=True)
    
    df_inter = generate_synthetic_interactions(df_offres, n=8000)
    
    X_train, X_test, y_train, y_test, vectorizer = build_features_no_leak(df_inter)
    
    # Entraînement des deux modèles sur le MÊME split
    ridge_model = train_ridge(X_train, y_train)
    mlp_model   = train_mlp(X_train, y_train)
    
    # Évaluation sur le MÊME test set
    print("\n[5] Évaluation comparative sur le jeu de test (30% indépendant) :")
    ridge_res = evaluate_model(ridge_model, X_test, y_test, "Ridge")
    mlp_res   = evaluate_model(mlp_model,   X_test, y_test, "MLP  ")
    
    # Tableau comparatif
    print("\n" + "=" * 50)
    print(f"  {'Modèle':<12} {'MAE':>8} {'RMSE':>8} {'R²':>8}")
    print("-" * 50)
    print(f"  {'Ridge':12} {ridge_res['mae']:>8.4f} {ridge_res['rmse']:>8.4f} {ridge_res['r2']:>8.4f}")
    print(f"  {'MLP (DL)':12} {mlp_res['mae']:>8.4f} {mlp_res['rmse']:>8.4f} {mlp_res['r2']:>8.4f}")
    print("=" * 50)
    
    # Sauvegarde des métriques
    all_metrics = {
        "ridge": {"mae": ridge_res['mae'], "rmse": ridge_res['rmse'], "r2": ridge_res['r2']},
        "mlp":   {"mae": mlp_res['mae'],   "rmse": mlp_res['rmse'],   "r2": mlp_res['r2']},
        "dataset": {
            "n_real_offers": len(df_offres),
            "n_interactions": 8000,
            "train_size": int(X_train.shape[0]),
            "test_size":  int(X_test.shape[0]),
            "note": "Interactions synthétiques générées depuis 369 offres réelles"
        }
    }
    with open(os.path.join(models_dir, 'comparison_metrics.json'), 'w') as f:
        json.dump(all_metrics, f, indent=2)
    
    # Mise à jour du fichier dl_metrics.json pour le dashboard (sans y_pred)
    dashboard_metrics = {
        "mae":        mlp_res['mae'],
        "rmse":       mlp_res['rmse'],
        "r2":         mlp_res['r2'],
        "ridge_mae":  ridge_res['mae'],
        "ridge_rmse": ridge_res['rmse'],
        "ridge_r2":   ridge_res['r2'],
    }
    with open(os.path.join(models_dir, 'dl_metrics.json'), 'w') as f:
        json.dump(dashboard_metrics, f, indent=2)
    
    # Graphiques
    generate_plots(y_test, ridge_res, mlp_res, mlp_model, models_dir)
    
    # Sauvegarde des modèles et du vectoriseur partagé
    with open(os.path.join(models_dir, 'ridge_model.pkl'), 'wb') as f:
        pickle.dump(ridge_model, f)
    with open(os.path.join(models_dir, 'tfidf_vectorizer.pkl'), 'wb') as f:
        pickle.dump(vectorizer, f)
    with open(os.path.join(models_dir, 'dl_model.pkl'), 'wb') as f:
        pickle.dump(mlp_model, f)
    with open(os.path.join(models_dir, 'dl_tfidf_vectorizer.pkl'), 'wb') as f:
        pickle.dump(vectorizer, f)  # Même vectoriseur pour les deux modèles
    
    print("\n[7] Tous les artefacts sauvegardés dans src/ml/models/")
    print("    - comparison_metrics.json  (métriques Ridge + MLP)")
    print("    - comparison_ridge_vs_mlp.png  (4 graphiques)")
    print("    - ridge_model.pkl + tfidf_vectorizer.pkl  (production)")
    print("    - dl_model.pkl  (expérimental)")
    print("\nPIPELINE COMPLET. Résultats reproductibles avec random_state=42.")


if __name__ == "__main__":
    main()
