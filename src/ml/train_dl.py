import pandas as pd
import numpy as np
import pickle
import os
import matplotlib.pyplot as plt
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.neural_network import MLPRegressor
import random

def create_synthetic_data(df_offres, n_interactions=5000):
    interactions = []
    for _ in range(n_interactions):
        lieu = df_offres.sample(1).iloc[0]
        user_city_match = random.choice([0, 1])
        user_tag_match = random.choice([0, 1])
        
        # Base score logic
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
    return pd.DataFrame(interactions)

def main():
    base_dir = os.path.dirname(__file__)
    models_dir = os.path.join(base_dir, 'models')
    os.makedirs(models_dir, exist_ok=True)
    
    print("[1] Loading data...")
    df_offres = pd.read_csv(os.path.join(base_dir, 'offres_dataset.csv'))
    df_offres['description'] = df_offres['description'].fillna('')
    df_offres['categorie'] = df_offres['categorie'].fillna('')
    df_offres['ville'] = df_offres['ville'].fillna('')
    df_offres['type_offre'] = df_offres['type_offre'].fillna('')

    print("[2] Generating synthetic interactions...")
    df_interactions = create_synthetic_data(df_offres, n_interactions=8000)

    print("[3] Text vectorization (TF-IDF)...")
    vectorizer = TfidfVectorizer(max_features=1000, stop_words='english')
    X_text = vectorizer.fit_transform(df_interactions['content']).toarray()
    
    X_user = df_interactions[['user_city_match', 'user_tag_match']].values
    X = np.hstack((X_user, X_text))
    y = df_interactions['target_score'].values

    # SPLIT 70% TRAIN / 30% TEST (Exigence du mémoire)
    print("[4] Splitting dataset (70% train / 30% test)...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)
    print(f"  -> Train size: {X_train.shape[0]}, Test size: {X_test.shape[0]}")

    print("[5] Building & Training Deep Learning architecture (MLPRegressor)...")
    # Architecture: Input -> 128 -> 64 -> 32 -> Output
    model = MLPRegressor(
        hidden_layer_sizes=(128, 64, 32),
        activation='relu',
        solver='adam',
        max_iter=30,
        early_stopping=True,
        validation_fraction=0.2,
        random_state=42,
        verbose=True
    )
    
    model.fit(X_train, y_train)

    print("[7] Evaluating on Test Set...")
    y_pred = model.predict(X_test)
    
    mae = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    r2 = r2_score(y_test, y_pred)
    
    print(f"Metrics: MAE={mae:.4f} | RMSE={rmse:.4f} | R2={r2:.4f}")
    
    # Save metrics to a file for the dashboard
    metrics_path = os.path.join(models_dir, 'dl_metrics.json')
    import json
    with open(metrics_path, 'w') as f:
        json.dump({'mae': mae, 'rmse': rmse, 'r2': r2}, f)

    print("[8] Saving artifacts...")
    # Plotting Learning Curve
    plt.figure(figsize=(10, 5))
    if hasattr(model, 'loss_curve_') and hasattr(model, 'validation_scores_'):
        plt.plot(model.loss_curve_, label='Train Loss (MSE)')
        # Validation score in scikit-learn MLP early stopping is R2 score, not loss.
        # So we just plot the train loss to show it's learning.
    plt.title('Deep Learning Learning Curve (MLPRegressor)')
    plt.xlabel('Epochs (Iterations)')
    plt.ylabel('Loss (MSE)')
    plt.legend()
    plt.savefig(os.path.join(models_dir, 'dl_learning_curve.png'))
    
    # Save Models
    with open(os.path.join(models_dir, 'dl_model.pkl'), 'wb') as f:
        pickle.dump(model, f)
    with open(os.path.join(models_dir, 'dl_tfidf_vectorizer.pkl'), 'wb') as f:
        pickle.dump(vectorizer, f)
        
    print("DONE! DL Model and plots saved to src/ml/models/")

if __name__ == "__main__":
    main()
