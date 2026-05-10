import subprocess
import json

def test_vertex():
    try:
        # Check if gcloud can get an access token
        token = subprocess.check_output(["gcloud", "auth", "print-access-token"]).decode("utf-8").strip()
        print(f"Token acquired: {token[:10]}...")
        
        # Test a simple predict call via curl to see if API is enabled
        project = "graphite-girder-495103-g5"
        url = f"https://us-central1-aiplatform.googleapis.com/v1/projects/{project}/locations/us-central1/publishers/google/models/gemini-2.5-pro:streamGenerateContent"
        
        payload = {
            "contents": [{"role": "user", "parts": [{"text": "say hi"}]}]
        }
        
        cmd = [
            "curl", "-X", "POST",
            "-H", f"Authorization: Bearer {token}",
            "-H", "Content-Type: application/json",
            "-d", json.dumps(payload),
            url
        ]
        
        result = subprocess.check_output(cmd).decode("utf-8")
        if "candidates" in result or "text" in result:
            print("Vertex AI Connectivity: SUCCESS")
        else:
            print(f"Vertex AI Connectivity: UNKNOWN RESPONSE: {result[:200]}")
    except Exception as e:
        print(f"Vertex AI Connectivity: FAILED: {e}")

test_vertex()
