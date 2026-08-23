import requests
import json

url = "https://data.nantesmetropole.fr/api/explore/v2.1/catalog/datasets/244400404_agenda-evenements-nantes-metropole_v2/records?limit=1"
r = requests.get(url)
print("Status code:", r.status_code)
if r.status_code == 200:
    results = r.json().get("results", [])
    if results:
        print("Sample Record Keys:", list(results[0].keys()))
        print("Sample Record:", json.dumps(results[0], indent=2, ensure_ascii=False))
