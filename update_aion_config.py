import json

config_path = "/Users/alexisperez/Library/Application Support/AionUi/config/aionui-config.decoded.json"

with open(config_path, 'r') as f:
    config = json.load(f)

for item in config.get('model.config', []):
    if item.get('platform') == 'gemini-vertex-ai':
        item['baseUrl'] = "https://us-central1-aiplatform.googleapis.com"
        item['apiKey'] = "graphite-girder-495103-g5"
        # Reset health status
        item['modelHealth'] = {}

with open(config_path, 'w') as f:
    json.dump(config, f, indent=2)

print("AionUi config updated successfully.")
