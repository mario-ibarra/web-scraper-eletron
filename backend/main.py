# backend/main.py
print("\n\n--- RUNNING THE COMPLETE AND FINAL VERSION OF main.py ---\n\n")
from flask import Flask, jsonify, request, Response, stream_with_context
import ollama
import traceback
import json
import sys
import os
from pathlib import Path

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Import local inference engine
try:
    from inference.llama_cpp import initialize_llama_engine, get_llama_engine
    llama_import_success = True
except ImportError as e:
    print(f"[FLASK] Warning: Could not import llama_cpp: {e}")
    llama_import_success = False
    # Create dummy functions
    def initialize_llama_engine(*args):
        return False
    def get_llama_engine():
        return None

app = Flask(__name__)

# Initialize llama.cpp engine
try:
    backend_path = os.path.dirname(os.path.abspath(__file__))
    models_path = os.path.join(backend_path, "models")
    llama_available = initialize_llama_engine(models_path)
    print(f"[FLASK] Llama.cpp engine available: {llama_available}")
except Exception as e:
    print(f"[FLASK] Error initializing llama engine: {e}")
    llama_available = False

# --- Model Loading Endpoint (Ollama) ---
@app.route('/api/models', methods=['GET'])
def get_ollama_models():
    """
    Handles fetching available models from the Ollama instance.
    """
    print("[FLASK] Request received at /api/models (Ollama)")
    try:
        response = ollama.list()
        models = []
        for model_obj in response.get('models', []):
            models.append({
                'name': model_obj.get('name', ''),
                'model': model_obj.get('name', ''),  # For consistency with local models
                'modified_at': model_obj.get('modified_at', ''),
                'size': model_obj.get('size', 0),
                'digest': model_obj.get('digest', ''),
                'details': model_obj.get('details', {}),
                'source': 'ollama'
            })
        return jsonify({'models': models})
    except Exception as e:
        print("\n\n--- [FLASK ERROR] /api/models ---")
        traceback.print_exc()
        return jsonify({"error": f"An unexpected error occurred: {e}"}), 500

# --- Local Model Endpoints ---
@app.route('/api/local/models', methods=['GET'])
def get_local_models():
    """Get list of locally available models"""
    print("[FLASK] Request received at /api/local/models")
    try:
        # Return empty list with 200 status instead of 404
        return jsonify({"models": []}), 200
    except Exception as e:
        print("\n\n--- [FLASK ERROR] /api/local/models ---")
        traceback.print_exc()
        return jsonify({"error": f"Failed to list local models: {e}"}), 500

@app.route('/api/local/chat/stream', methods=['POST'])
def local_chat_stream():
    """Stream chat completion using local llama.cpp engine"""
    print("[FLASK] Request received at /api/local/chat/stream")
    try:
        def generate():
            try:
                # For now, return a simple mock response
                yield json.dumps({'content': 'Hello from local model! This is a mock response since llama.cpp is not fully integrated yet.'}) + '\n'
                yield json.dumps({'done': True}) + '\n'
            except Exception as e:
                print(f"\n--- [FLASK CRITICAL ERROR] CRASH INSIDE LOCAL STREAM ---")
                traceback.print_exc()
                yield json.dumps({'error': f"Local inference error: {str(e)}"}) + '\n'
        
        return Response(stream_with_context(generate()), mimetype='application/json')
        
    except Exception as e:
        print(f"[FLASK DEBUG ERROR] Error during local request processing: {e}")
        traceback.print_exc()
        return jsonify({"error": "Invalid request"}), 400

# --- Chat Streaming Endpoint (Ollama) ---
@app.route('/api/chat/stream', methods=['POST'])
def chat_stream():
    print("\n--- [FLASK DEBUG] Request received at /api/chat/stream (Ollama) ---")
    try:
        data = request.get_json()
        model = data.get('model')
        messages = data.get('messages')
        
        if not model or not messages:
            return jsonify({"error": "Missing 'model' or 'messages'"}), 400

        print("[FLASK DEBUG] Pre-processing messages for image data...")
        for message in messages:
            if 'images' in message and message['images']:
                clean_images = []
                for image_data_url in message['images']:
                    try:
                        _header, encoded_data = image_data_url.split(',', 1)
                        clean_images.append(encoded_data)
                    except ValueError:
                        print("[FLASK DEBUG WARNING] Skipping an image that was not a valid Data URL.")
                        pass
                
                message['images'] = clean_images
        
        print("\n--- [FLASK DEBUG] FINAL PAYLOAD TO OLLAMA (Image data truncated) ---")
        for msg in messages:
            msg_copy = msg.copy()
            if 'images' in msg_copy and msg_copy['images']:
                msg_copy['images'] = [f"{img[:30]}..." for img in msg_copy['images']]
            print(json.dumps(msg_copy, indent=2))
        print("------------------------------------------------------------------\n")

    except Exception as e:
        print(f"[FLASK DEBUG ERROR] Error during request pre-processing: {e}")
        traceback.print_exc()
        return jsonify({"error": "Invalid JSON in request body"}), 400
    
    def generate():
        try:
            stream = ollama.chat(model=model, messages=messages, stream=True)
            for chunk in stream:
                if 'message' in chunk and 'content' in chunk['message']:
                    yield json.dumps({'content': chunk['message']['content']}) + '\n'
        except Exception as e:
            print(f"\n--- [FLASK CRITICAL ERROR] CRASH INSIDE OLLAMA STREAM ---")
            traceback.print_exc()
            yield json.dumps({'error': f"Ollama API Error: {str(e)}"}) + '\n'

    return Response(stream_with_context(generate()), mimetype='application/json')

# --- Health check endpoint ---
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok"}), 200

# --- Server Start ---
if __name__ == '__main__':
    print("PYTHON_SERVER_READY") 
    app.run(host='127.0.0.1', port=5000, debug=True, use_reloader=False)