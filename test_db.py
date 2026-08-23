import os
from dotenv import load_dotenv
from supabase import create_client, Client

# Charger les variables d'environnement depuis le fichier .env
load_dotenv()

url: str = os.environ.get("SUPABASE_URL", "")
key: str = os.environ.get("SUPABASE_KEY", "")

if not url or not key:
    print("❌ Erreur : SUPABASE_URL ou SUPABASE_KEY non défini dans le fichier .env")
    exit(1)

# Initialisation du client Supabase
try:
    supabase: Client = create_client(url, key)
    # Tenter une lecture de la table 'evenements'
    reponse = supabase.table("evenements").select("*").limit(1).execute()
    print("[OK] Connexion reussie a Supabase !")
    print("Donnees actuelles dans la table 'evenements' :", reponse.data)
except Exception as e:
    print("[ERREUR] Connexion a Supabase echouee :", str(e))

