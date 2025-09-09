print("\n\n--- RUNNING THE COMPLETE AND FINAL VERSION OF main.py ---\n\n")
from flask import Flask, jsonify, request, Response, stream_with_context
import ollama
import traceback
import json

app = Flask(__name__)

# --- Model Loading Endpoint ---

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
            details_obj = model_obj.details
            details_dict = {}
            if details_obj:
                details_dict = {
                    'parent_model': getattr(details_obj, 'parent_model', ''),
                    'format': getattr(details_obj, 'format', ''),
                    'family': getattr(details_obj, 'family', ''),
                    'families': getattr(details_obj, 'families', []),
                    'parameter_size': getattr(details_obj, 'parameter_size', ''),
                    'quantization_level': getattr(details_obj, 'quantization_level', '')
                }

            clean_dict = {
                'name': getattr(model_obj, 'model', ''),
                'model': getattr(model_obj, 'model', ''),
                'modified_at': getattr(model_obj, 'modified_at', None).isoformat() if getattr(model_obj, 'modified_at', None) else '',
                'size': getattr(model_obj, 'size', 0),
                'digest': getattr(model_obj, 'digest', ''),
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

# --- Chat Streaming Endpoint ---

@app.route('/api/chat/stream', methods=['POST'])
def chat_stream():
    """
    Handles streaming chat completions from Ollama.
    This is the full, working implementation.
    """
    print("\n--- [FLASK] Request received at /api/chat/stream ---")
    try:
        data = request.get_json()
        model = data.get('model')
        messages = data.get('messages')
        
        if not model or not messages:
            return jsonify({"error": "Missing 'model' or 'messages' in request body"}), 400
    except Exception as e:
        return jsonify({"error": "Invalid JSON in request body"}), 400
    
    def generate():
        try:
            stream = ollama.chat(model=model, messages=messages, stream=True)
            for chunk in stream:
                if 'message' in chunk and 'content' in chunk['message']:
                    yield json.dumps({'content': chunk['message']['content']}) + '\n'
        except Exception as e:
            print(f"\n\n--- [FLASK ERROR] /api/chat/stream ---")
            traceback.print_exc()
            yield json.dumps({'error': str(e)}) + '\n'

    return Response(stream_with_context(generate()), mimetype='text/event-stream')


# --- Server Start ---

if __name__ == '__main__':
    print("PYTHON_SERVER_READY") 
    app.run(host='127.0.0.1', port=5000)