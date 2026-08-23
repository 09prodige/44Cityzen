import os
import sys
import json
sys.path.append(os.path.abspath(os.path.dirname(__file__)))
from src.ml.recommender import load_offres_from_db, OffresRecommender
from src.nlp.intent_parser import IntentParser

df = load_offres_from_db()
if not df.empty:
    message = "Sport"
    parser = IntentParser()
    intent = parser.parse_query(message)
    detected_hub = intent.get('hub')
    print(f"Detected Hub: {detected_hub}")
    
    recommender = OffresRecommender()
    recommender.fit(df)
    recs, total = recommender.recommend(search_query=message, type_filter=detected_hub, top_n=3, page=1, sort_by='match')
    records = recs.fillna('').to_dict(orient='records')
    try:
        j = json.dumps({
            "status": "success", 
            "reply": "Test reply",
            "recommendations": records
        })
        print("JSON dumps SUCCESS")
    except Exception as e:
        print(f"JSON dumps ERROR: {e}")
