import http.server
import json
import subprocess
import os

PORT = 18790

class BridgeHandler(http.server.BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        if self.path == '/health':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps({"status": "ok"}).encode())

    def do_POST(self):
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        data = json.loads(post_data)
        
        command = data.get('command')
        result = {"status": "error", "message": "Unknown command"}

        if command == 'check_api':
            try:
                out = subprocess.check_output(['python3', 'vertex_test.py'], stderr=subprocess.STDOUT, text=True)
                result = {"status": "success", "output": out}
            except Exception as e:
                result = {"status": "error", "message": str(e)}
        
        elif command == 'run_swarm':
            try:
                out = subprocess.check_output(['./aionfull', 'swarm'], stderr=subprocess.STDOUT, text=True)
                result = {"status": "success", "output": out}
            except Exception as e:
                result = {"status": "error", "message": str(e)}

        elif command == 'get_status':
            try:
                out = subprocess.check_output(['./aionfull', 'status'], stderr=subprocess.STDOUT, text=True)
                result = {"status": "success", "output": out}
            except Exception as e:
                result = {"status": "error", "message": str(e)}

        elif command == 'reconnect':
            try:
                # This opens a browser window for gcloud auth
                subprocess.Popen(['gcloud', 'auth', 'login'])
                result = {"status": "success", "message": "Auth window opened."}
            except Exception as e:
                result = {"status": "error", "message": str(e)}

        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(result).encode())

if __name__ == "__main__":
    print(f"Starting Shirt HQ Bridge on port {PORT}...")
    server = http.server.HTTPServer(('localhost', PORT), BridgeHandler)
    server.serve_forever()
