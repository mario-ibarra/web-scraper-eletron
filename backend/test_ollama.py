# D:/.../backend/test_ollama.py
import ollama
import sys

print(f"--- Running Ollama Diagnostic Script ---")
print(f"Python version: {sys.version}")
print(f"Ollama library location: {ollama.__file__}")

try:
    response = ollama.list()
    
    print("\n--- DIAGNOSTIC RESULTS ---")
    print(f"Type of the main response object: {type(response)}")
    print(f"Raw response content:\n{response}\n")

    # This part will likely fail, which is what we want to see
    print("--- Attempting to access data like a dictionary ---")
    models_list = response['models']
    print(f"Type of the 'models' list: {type(models_list)}")

    if models_list:
        print(f"Type of the first item in the list: {type(models_list[0])}")
        print(f"First item content: {models_list[0]}")
    
    print("\n[SUCCESS] Library is returning a dictionary as expected.")

except Exception as e:
    print(f"\n[FAILURE] The test failed as predicted.")
    print(f"Error Type: {type(e)}")
    print(f"Error Message: {e}")
    print("\nThis confirms the 'ollama' library is returning an unexpected object type, not a dictionary.")