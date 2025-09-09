print("\n\n--- RUNNING THE FINAL, ROBUST VERSION OF main.py ---\n\n")
from flask import Flask, jsonify
import ollama
import traceback

app = Flask(__name__)

@app.route('/api/models', methods=['GET'])
def get_models():
    print("[FLASK] Request received at /api/models")
    try:
        response_object = ollama.list()
        
        clean_models_list = []
        
        for model_obj in response_object['models']:
            # Step 1: Safely build the nested details dictionary first.
            # getattr(object, 'attribute', default_value) prevents crashing.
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

            # Step 2: Now build the main model dictionary.
            clean_dict = {
                'name': getattr(model_obj, 'model', ''), # Safely get the model name
                'model': getattr(model_obj, 'model', ''),
                'modified_at': getattr(model_obj, 'modified_at', None).isoformat() if getattr(model_obj, 'modified_at', None) else '',
                'size': getattr(model_obj, 'size', 0),
                'digest': getattr(model_obj, 'digest', ''),
                'details': details_dict
            }
            clean_models_list.append(clean_dict)
        
        final_response = {'models': clean_models_list}

        print(f"[FLASK] Success! Robustly serialized {len(final_response['models'])} models.")
        
        return jsonify(final_response)

    except Exception as e:
        print("\n\n--- [FLASK ERROR] ---")
        traceback.print_exc()
        print("---------------------\n\n")
        return jsonify({"error": f"An unexpected error occurred: {e}"}), 500

if __name__ == '__main__':
    print("PYTHON_SERVER_READY") 
    app.run(host='127.0.0.1', port=5000)