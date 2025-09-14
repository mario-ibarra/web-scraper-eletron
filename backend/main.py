print("\n\n--- RUNNING THE COMPLETE AND FINAL VERSION OF main.py ---\n\n")
from flask import Flask, jsonify, request, Response, stream_with_context
import ollama
import traceback
import json

app = Flask(__name__)

# --- Model Loading Endpoint (Restored your correct logic) ---

@app.route('/api/models', methods=['GET'])
def get_models():
    """
    Handles fetching available models from the Ollama instance.
    This version correctly handles all custom objects and data types.
    """
    print("[FLASK] Request received at /api/models")
    try:
        response_object = ollama.list()
        
        clean_models_list = []
        
        for model_obj in response_object['models']:
            details_obj = model_obj.get('details', {})
            details_dict = {
                'parent_model': details_obj.get('parent_model', ''),
                'format': details_obj.get('format', ''),
                'family': details_obj.get('family', ''),
                'families': details_obj.get('families', []),
                'parameter_size': details_obj.get('parameter_size', ''),
                'quantization_level': details_obj.get('quantization_level', '')
            }

            clean_dict = {
                'name': model_obj.get('name', ''),
                'model': model_obj.get('model', ''),
                'modified_at': model_obj.get('modified_at', ''),
                'size': model_obj.get('size', 0),
                'digest': model_obj.get('digest', ''),
                'details': details_dict
            }
            clean_models_list.append(clean_dict)
        
        final_response = {'models': clean_models_list}
        print(f"[FLASK] Success! Correctly serialized and returning {len(final_response['models'])} models.")
        return jsonify(final_response)

    except Exception as e:
        print("\n\n--- [FLASK ERROR] /api/models ---")
        traceback.print_exc()
        return jsonify({"error": f"An unexpected error occurred: {e}"}), 500

# --- Chat Streaming Endpoint (With Debugging Prints) ---

@app.route('/api/chat/stream', methods=['POST'])
def chat_stream():
    print("\n--- [FLASK DEBUG] Request received at /api/chat/stream ---")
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

# --- Server Start ---
if __name__ == '__main__':
    print("PYTHON_SERVER_READY") 
    # ✅ THE DEFINITIVE FIX: Keep debug for error pages, but disable the reloader
    # that hides the traceback from Electron's process logger.
    app.run(host='127.0.0.1', port=5000, debug=True, use_reloader=False)