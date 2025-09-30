import os
import sys
from flask import Flask, request, jsonify, Response
import threading
import queue
import time
import json

# Add the backend directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__)))

from inference.llama_cpp import get_llama_engine_instance, initialize_llama_engine

app = Flask(__name__)

# Add CORS manually instead of using flask-cors
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

# Initialize the engine
llama_engine = get_llama_engine_instance()

def is_valid_model_path(model_path):
    """
    Validate that the model path is safe and points to a .gguf file.
    """
    # Normalize the path for cross-platform compatibility
    normalized_path = os.path.normpath(model_path)
    
    # Check if it's a .gguf file
    if not normalized_path.lower().endswith('.gguf'):
        return False
    
    # Check if the file exists
    if not os.path.exists(normalized_path):
        return False
    
    # Get the backend directory (where this file is located)
    backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # Go up 2 levels from backend/main.py to project root
    public_models_dir = os.path.join(backend_dir, 'public', 'models')
    public_models_dir = os.path.normpath(public_models_dir)
    
    # Convert both paths to absolute and normalize
    abs_model_path = os.path.abspath(normalized_path)
    abs_public_dir = os.path.abspath(public_models_dir)
    
    print(f"[FLASK] Validating: {abs_model_path} against allowed directory: {abs_public_dir}")
    
    # Check if the model path starts with the public models directory
    try:
        # Use os.path.commonpath to check if the model path is within the allowed directory
        common_path = os.path.commonpath([abs_model_path, abs_public_dir])
        is_valid = common_path == abs_public_dir
        print(f"[FLASK] Path validation result: {is_valid}")
        return is_valid
    except Exception as e:
        print(f"[FLASK] Path validation error: {e}")
        return False

@app.route('/api/local_stream', methods=['POST'])
def local_stream():
    try:
        data = request.json
        if data is None:
            return jsonify({'error': 'No JSON payload received'}), 400
        model_path = data.get('model')
        messages = data.get('messages', [])
        
        # Validate inputs
        if not model_path:
            return jsonify({"error": "Model path is required"}), 400
        if not messages:
            return jsonify({"error": "Messages are required"}), 400
        
        # Validate model path (security check)
        print(f"[FLASK] Validating model path: {model_path}")
        if not is_valid_model_path(model_path):
            print(f"[FLASK] Invalid model path: {model_path}")
            return jsonify({"error": "Invalid model path"}), 400
        
        def generate():
            try:
                print(f"[FLASK] Creating chat stream for model: {model_path}")
                stream = llama_engine.create_chat_stream(model_path, messages)
                for chunk in stream:
                    if 'error' in chunk:
                        print(f"[FLASK] Streaming error: {chunk['error']}")
                        yield f"data: {json.dumps({'error': chunk['error']})}\n\n"
                        break
                    elif chunk.get('done'):
                        print(f"[FLASK] Stream completed successfully")
                        yield f"data: {json.dumps({'done': True})}\n\n"
                        break
                    else:
                        content = chunk.get('content', '')
                        if content:  # Only yield if there's content
                            yield f"data: {json.dumps({'content': content})}\n\n"
            except Exception as e:
                print(f"[FLASK] Streaming error: {e}")
                yield f"data: {json.dumps({'error': str(e)})}\n\n"
        
        return Response(
            generate(),
            mimetype='text/event-stream',
            headers={
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
                'Access-Control-Allow-Origin': '*',
            }
        )
        
    except Exception as e:
        print(f"[FLASK] Error in local_stream: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/api/stop_local_stream', methods=['POST'])
def stop_local_stream():
    # Currently, we can't interrupt the stream from here
    # This is a placeholder for future implementation
    return jsonify({"status": "stop requested"})

@app.route('/api/get_local_models', methods=['GET'])
def get_local_models():
    try:
        # This endpoint is now handled by IPC, so we'll return a simple response
        # The actual model listing happens in the IPC handler
        return jsonify({"models": [], "message": "Use IPC getLocalModels instead"})
    except Exception as e:
        print(f"[FLASK] Error getting local models: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/test', methods=['GET'])
def test():
    return jsonify({"status": "Backend is running"})

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "ok"})

if __name__ == '__main__':
    if initialize_llama_engine():
        print("[FLASK] Starting server...")
        app.run(host='127.0.0.1', port=5001, debug=False, threaded=True)
    else:
        print("[FLASK] Failed to initialize llama engine. Server not started.")