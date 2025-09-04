import ollama

class OllamaAgent:
    """
    A class to interact with the Ollama model for streaming chat responses.
    """
    def __init__(self):
        """
        Initializes the Ollama client.
        """
        try:
            self.client = ollama.Client()
            # A quick check to see if the client is connected
            self.client.list() 
        except Exception as e:
            print(f"[ERROR] Could not connect to Ollama client: {e}")
            self.client = None

    def stream_chat(self, model_name, messages):
        """
        Streams a chat response from the specified Ollama model.
        
        Args:
            model_name (str): The name of the model to use (e.g., 'qwen3-coder:latest').
            messages (list): A list of message dictionaries, following the Ollama API format.

        Yields:
            str: Chunks of the response content as they are generated.
        """
        if not self.client:
            yield "Error: Ollama client not available."
            return

        try:
            # ollama.chat returns a generator when stream=True
            stream = self.client.chat(
                model=model_name,
                messages=messages,
                stream=True
            )
            
            # We iterate over the stream and yield the content of each chunk
            for chunk in stream:
                if 'content' in chunk['message']:
                    yield chunk['message']['content']

        except Exception as e:
            print(f"[ERROR] An error occurred during chat streaming: {e}")
            yield f"An error occurred: {str(e)}"