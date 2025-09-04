from flask import Flask, jsonify, request, Response, stream_with_context
from flask_cors import CORS
from ollama_agent import OllamaAgent
import ollama
import traceback
import base64
import io


app = Flask(__name__)

CORS(app, origins="*", methods=["GET", "POST", "OPTIONS"], headers="*")

agent = OllamaAgent()



@app.route('/models', methods=['GET'])
def get_models():
    try:
        response_data = ollama.list()
        models_list = [
            {"name": model.get('name'), "model": model.get('model'), "modified_at": model.get('modified_at'), "size": model.get('size'), "digest": model.get('digest')}
            for model in response_data['models']
        ]
        return jsonify({"models": models_list})
    except Exception as e:
        print(f"[ERROR] /models endpoint failed: {e}")
        return jsonify({"error": "Failed to fetch Ollama models.", "details": str(e)}), 500

@app.route('/chat', methods=['POST'])
def chat_stream():
    data = request.get_json()
    model = data.get('model')
    messages = data.get('messages')
    if not model or not messages: return jsonify({"error": "Missing model or messages"}), 400

    def generate():
        try:
            stream = agent.stream_chat(model_name=model, messages=messages)
            for chunk in stream:
                yield chunk
        except Exception as e:
            print(f"[ERROR] /chat streaming failed: {e}")
            yield f"STREAM_ERROR: {str(e)}"

    return Response(stream_with_context(generate()), mimetype='text/plain')

@app.route('/vision-chat', methods=['POST'])
def vision_chat_stream():
    """Endpoint for vision model chat with image support"""
    try:
        data = request.get_json()
        model = data.get('model')
        messages = data.get('messages')
        
        if not model or not messages:
            return jsonify({"error": "Missing model or messages"}), 400

        def generate():
            try:
                # Stream the response from Ollama
                stream = ollama.chat(
                    model=model,
                    messages=messages,
                    stream=True
                )
                
                for chunk in stream:
                    if 'message' in chunk and 'content' in chunk['message']:
                        yield chunk['message']['content']
                        
            except Exception as e:
                print(f"[ERROR] Vision chat streaming failed: {e}")
                yield f"Error: {str(e)}"

        return Response(stream_with_context(generate()), mimetype='text/plain')
        
    except Exception as e:
        print(f"[ERROR] /vision-chat endpoint failed: {e}")
        traceback.print_exc()
        return jsonify({"error": "Failed to process vision chat"}), 500

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)