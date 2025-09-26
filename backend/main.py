# Debug: Show where Python is looking for modules
import inference.llama_cpp
print(f"[FLASK] llama_cpp module file: {inference.llama_cpp.__file__}")
print("\n--- AI SWISS KNIFE BACKEND ---\n")
from flask import Flask, jsonify, request, Response, stream_with_context
import traceback
import json
import sys
import os

print(f"[FLASK] Python path: {sys.path}")
print(f"[FLASK] Current working directory: {os.getcwd()}")
print(f"[FLASK] Files in backend/inference/: {os.listdir(os.path.join(os.path.dirname(__file__), 'inference'))}")

# Debug: Show the actual location of the imported module

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Import local inference engine
try:
    from inference.llama_cpp import initialize_llama_engine, get_llama_engine_instance
    # Initialize the engine immediately on startup
    llama_available = initialize_llama_engine()
    print(f"[FLASK] Llama.cpp engine available: {llama_available}")
except ImportError as e:
    print(f"[FLASK] CRITICAL: Could not import or initialize llama_cpp: {e}", file=sys.stderr)
    llama_available = False
    # Create dummy functions if import fails
    def get_llama_engine_instance(): return None

app = Flask(__name__)

# --- Local Model Endpoints ---
@app.route('/api/local/models', methods=['GET'])
def get_local_models():
    """This endpoint is deprecated."""
    print("[FLASK] Request to deprecated endpoint /api/local/models")
    return jsonify({"message": "This endpoint is deprecated.", "models": []}), 200

@app.route('/api/local/chat/stream', methods=['POST'])
def local_chat_stream():
    print("\n" + "="*60)
    print("=== NEW LOCAL CHAT REQUEST ===")
    print("="*60)
    print(f"[FLASK] Raw request data: {request.data}")
    print(f"[FLASK] Content-Type: {request.content_type}")
    
    if not llama_available:
        print("[FLASK] Llama engine not available")
        return jsonify({"error": "Local inference engine is not available."}), 503

    try:
        data = request.get_json()
        model_path = data.get('model')
        messages = data.get('messages')

        if not model_path or not messages:
            print(f"[FLASK] Missing model ({model_path}) or messages ({messages})")
            return jsonify({"error": "Missing 'model' (file path) or 'messages' in request"}), 400

        print(f"[FLASK] Received model path for inference: {model_path}")
        print(f"[FLASK] Received messages: {messages}")

        engine = get_llama_engine_instance()
        if not engine:
            print("[FLASK] Failed to get engine instance")
            return jsonify({"error": "Local inference engine failed to initialize."}), 500

        def generate():
            print("[FLASK] Starting generator function...")
            try:
                print("[FLASK] Calling engine.create_chat_stream...")
                stream_generator = engine.create_chat_stream(model_path=model_path, messages=messages)
                print(f"[FLASK] Got stream generator: {type(stream_generator)}")
                
                chunk_count = 0
                for chunk in stream_generator:
                    chunk_count += 1
                    print(f"[FLASK] Generator #{chunk_count} yielded: {chunk}")
                    
                    # CRITICAL: Check if this is the problematic mock response
                    if isinstance(chunk, dict) and 'content' in chunk:
                        content = chunk['content']
                        if 'mock' in str(content).lower() or 'Hello from local model' in str(content):
                            print(f"[FLASK] *** CRITICAL: MOCK RESPONSE DETECTED! ***: {chunk}")
                            print(f"[FLASK] This chunk contains the mock message!")
                    
                    json_chunk = json.dumps(chunk) + '\n'
                    print(f"[FLASK] Yielding JSON chunk: {json_chunk.strip()}")
                    yield json_chunk
                    
            except Exception as e:
                print(f"[FLASK] Exception in generator: {e}")
                traceback.print_exc()
                yield json.dumps({'error': f"Stream generation error: {str(e)}"}) + '\n'
        
        print("[FLASK] Returning Response with stream_with_context...")
        return Response(stream_with_context(generate()), mimetype='application/x-json-stream')
        
    except Exception as e:
        print(f"[FLASK] Error processing /api/local/chat/stream request: {e}", file=sys.stderr)
        traceback.print_exc()
        return jsonify({"error": f"Invalid request format: {str(e)}"}), 400

# --- Health check endpoint ---
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "llama_available": llama_available}), 200

# --- Server Start ---
if __name__ == '__main__':
    print("PYTHON_SERVER_READY") 
    sys.stdout.flush()
    app.run(host='127.0.0.1', port=5000, debug=True, use_reloader=False)