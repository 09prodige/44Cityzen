import sys
import os
import pandas as pd

# Ajouter la racine du projet au path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from src.ml.recommender import load_offres_from_db

def export_to_csv():
    print("Exportation de la base de données vers CSV pour Colab...")
    df = load_offres_from_db()
    
    if df.empty:
        print("Erreur : La base de données est vide.")
        return
    
    output_path = os.path.join(os.path.dirname(__file__), "offres_dataset.csv")
    df.to_csv(output_path, index=False, encoding='utf-8')
    print(f"[SUCCES] Dataset exporté avec {len(df)} lignes vers {output_path}")
    print("Vous pourrez uploader ce fichier sur Google Colab pour entraîner votre modèle.")

if __name__ == "__main__":
    export_to_csv()
