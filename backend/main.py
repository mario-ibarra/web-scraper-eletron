# backend/main.py
import os
import sys
from flask import Flask, request, jsonify, Response
import json

# Add the backend directory to the path
sys.path.append(os.path.dirname(__file__))

from inference.llama_cpp import get_llama_engine_instance, initialize_llama_engine
from model_manager import ModelManager  # IMPORT the ModelManager class
from job_scraper.service import get_job_scraper_service  # Job scraper service

app = Flask(__name__)

# --- CORS SETUP ---
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

# --- INITIALIZATION ---
llama_engine = get_llama_engine_instance()
# Instantiate the model manager, telling it the backend directory path
backend_dir_path = os.path.dirname(os.path.abspath(__file__))
model_manager = ModelManager(base_dir=backend_dir_path)

# --- SECURITY VALIDATION ---
def is_valid_model_path(model_path):
    """
    Validate that the model path is safe and points to a GGUF file
    within our managed models directory.
    """
    models_dir = os.path.normpath(model_manager.models_dir)
    
    # Normalize the incoming path and make it absolute
    abs_model_path = os.path.abspath(os.path.normpath(model_path))

    # Check that the file exists and is within the allowed directory
    if not abs_model_path.startswith(models_dir):
        print(f"[FLASK-SECURITY] Path Traversal Attempt Denied: {abs_model_path} is outside of {models_dir}")
        return False
    if not abs_model_path.lower().endswith('.gguf'):
        print(f"[FLASK-SECURITY] Invalid File Type: {abs_model_path}")
        return False
    if not os.path.exists(abs_model_path):
        print(f"[FLASK-SECURITY] File Not Found: {abs_model_path}")
        return False
        
    return True

# --- API ENDPOINTS ---

@app.route('/api/get_local_models', methods=['GET'])
def get_local_models():
    """
    NEW: This is now the single source of truth for models.
    It returns the full model manifest with download status.
    """
    try:
        models_status = model_manager.get_local_models_status()
        return jsonify(models_status)
    except Exception as e:
        print(f"[FLASK] Error getting local models: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/local_stream', methods=['POST'])
def local_stream():
    try:
        data = request.json
        if data is None: return jsonify({'error': 'No JSON payload received'}), 400
        
        model_path = data.get('model') # This should be the FULL path sent from the frontend
        messages = data.get('messages', [])
        
        if not all([model_path, messages]):
            return jsonify({"error": "Model path and messages are required"}), 400
        
        print(f"[FLASK] Validating model path for inference: {model_path}")
        if not is_valid_model_path(model_path):
            return jsonify({"error": "Invalid or unsafe model path provided"}), 400
        
        def generate():
            try:
                stream = llama_engine.create_chat_stream(model_path, messages)
                for chunk in stream:
                    if 'error' in chunk:
                        yield f"data: {json.dumps({'error': chunk['error']})}\n\n"
                        break
                    elif chunk.get('done'):
                        yield f"data: {json.dumps({'done': True})}\n\n"
                        break
                    else:
                        content = chunk.get('content', '')
                        if content:
                            yield f"data: {json.dumps({'content': content})}\n\n"
            except Exception as e:
                print(f"[FLASK] Streaming error: {e}")
                yield f"data: {json.dumps({'error': str(e)})}\n\n"
        
        return Response(generate(), mimetype='text/event-stream')
        
    except Exception as e:
        print(f"[FLASK] Error in local_stream: {e}")
        return jsonify({"error": str(e)}), 500

# --- Health and Test Endpoints ---
@app.route('/api/test', methods=['GET'])
def test():
    return jsonify({"status": "Backend is running"})

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "ok"})

# --- JOB SCRAPER ENDPOINTS ---
@app.route('/api/search_jobs', methods=['POST'])
def search_jobs():
    """Search for jobs across Norwegian job portals"""
    try:
        data = request.json
        if data is None:
            return jsonify({'error': 'No JSON payload received'}), 400
        
        keywords = data.get('keywords', '')
        location = data.get('location', 'Norge')
        sources = data.get('sources', ['nav'])
        job_type = data.get('jobType', '')
        date_posted = data.get('datePosted', '')
        
        if not keywords:
            return jsonify({'error': 'Keywords are required'}), 400
        
        print(f"[FLASK] Job search request: keywords='{keywords}', sources={sources}")
        
        # Get the job scraper service
        scraper_service = get_job_scraper_service()
        
        # Perform the search (synchronous wrapper)
        result = scraper_service.search_sync(
            keywords=keywords,
            location=location,
            sources=sources,
            job_type=job_type,
            date_posted=date_posted
        )
        
        return jsonify(result)
        
    except Exception as e:
        print(f"[FLASK] Error in search_jobs: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e), 'success': False, 'jobs': []}), 500

# --- MAIN EXECUTION ---
if __name__ == '__main__':
    if initialize_llama_engine():
        print("[FLASK] Starting server...")
        app.run(host='127.0.0.1', port=5500, debug=False) # threaded=True is default in modern Flask
    else:
        print("[FLASK] Failed to initialize llama engine. Server not started.")