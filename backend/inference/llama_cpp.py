#/backend/inference/llama_cpp.py
import os
import sys
import threading
from typing import Iterator, Dict, Any, List
import json

# Global variables for the Llama engine
_engine_lock = threading.Lock()

def initialize_llama_engine():
    """
    Initialize the llama.cpp engine.
    Returns True if successful, False otherwise.
    """
    try:
        # Import llama_cpp only when needed to avoid import issues
        import llama_cpp
        print(f"[LLAMA_CPP] Successfully imported llama-cpp-python version: {getattr(llama_cpp, '__version__', 'unknown')}")
        return True
    except ImportError as e:
        print(f"[LLAMA_CPP] ImportError: {e}")
        print("[LLAMA_CPP] llama-cpp-python is not installed or not available")
        return False
    except Exception as e:
        print(f"[LLAMA_CPP] Error initializing llama-cpp-python: {e}")
        return False

class LocalLlamaEngine:
    """
    A wrapper class for the llama.cpp engine that handles model loading and inference.
    """
    
    def __init__(self):
        self.model_instances = {}  # Cache loaded models by path
        self.current_model_path = None
        self.current_model_instance = None
    
    def _load_model(self, model_path: str):
        """
        Load a model from the given path.
        """
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model file does not exist: {model_path}")
        
        # Check if we already have this model loaded
        if model_path in self.model_instances:
            print(f"[LLAMA_ENGINE] Using cached model instance for: {model_path}")
            self.current_model_path = model_path
            self.current_model_instance = self.model_instances[model_path]
            return self.current_model_instance
        
        try:
            from llama_cpp import Llama
            print(f"[LLAMA_ENGINE] Loading model from: {model_path}")
            
            # Determine context size based on model size
            model_size = os.path.getsize(model_path) / (1024 * 1024)  # Size in MB
            n_ctx = 2048  # Default
            if model_size > 5000:  # > 5GB
                n_ctx = 4096
            elif model_size > 2000:  # > 2GB
                n_ctx = 32768
            elif model_size > 1000:  # > 1GB
                n_ctx = 4096
            else:
                n_ctx = 2048  # For smaller models like tinyllama
            
            print(f"[LLAMA_ENGINE] Model size: {model_size:.2f}MB, Context: {n_ctx}")
            
            # Load the model with appropriate settings
            model = Llama(
                model_path=model_path,
                n_ctx=n_ctx,  # Context window size
                n_threads=4,  # Number of threads to use
                n_gpu_layers=-1,  # Use GPU if available (set to -1 for full GPU, or specific number for partial)
                verbose=False,  # Set to True for debugging
                logits_all=False,  # Disable logits for better performance
                use_mmap=True,  # Use memory mapping
                use_mlock=False,  # Don't lock memory (can cause issues on some systems)
            )
            
            # Cache the model instance
            self.model_instances[model_path] = model
            self.current_model_path = model_path
            self.current_model_instance = model
            
            print(f"[LLAMA_ENGINE] Successfully loaded model: {model_path}")
            return model
            
        except Exception as e:
            print(f"[LLAMA_ENGINE] Error loading model {model_path}: {e}")
            import traceback
            traceback.print_exc()
            raise
    
    def create_chat_stream(self, model_path: str, messages: List[Dict[str, str]]) -> Iterator[Dict[str, Any]]:
        """
        Create a streaming chat response.
        Yields chunks of the response as they become available.
        """
        print(f"[LLAMA_ENGINE] Starting chat stream for model: {model_path}")
        print(f"[LLAMA_ENGINE] Messages: {messages}")
        
        try:
            # Load or get cached model instance
            model = self._load_model(model_path)
            
            # Prepare the conversation for the model
            formatted_messages = []
            for msg in messages:
                role = msg.get('role', 'user')
                content = msg.get('content', '')
                formatted_messages.append({"role": role, "content": content})
            
            print(f"[LLAMA_ENGINE] Calling model.create_chat_completion with messages: {formatted_messages}")
            
            # Generate the response using the model with improved settings
            response = model.create_chat_completion(
                messages=formatted_messages,
                stream=True,
                temperature=0.7,
                max_tokens=2048,  # Increase max tokens to allow longer responses
                top_p=0.9,
                repeat_penalty=1.1,
                stop=["</s>", "[INST]", "[/INST]", "</s>", "User:", "Assistant:", "user:", "assistant:"],  # Common stop tokens
            )
            
            print(f"[LLAMA_ENGINE] Response generator created: {type(response)}")
            
            # Track the full response and handle streaming
            full_response = ""
            chunk_count = 0
            
            for chunk in response:
                chunk_count += 1
                print(f"[LLAMA_ENGINE] Processing chunk #{chunk_count}: {chunk}")
                
                # Handle different response formats
                if isinstance(chunk, dict):
                    if 'choices' in chunk and len(chunk['choices']) > 0:
                        choice = chunk['choices'][0]
                        
                        # Handle the streaming format
                        if 'delta' in choice:
                            if 'content' in choice['delta']:
                                content = choice['delta']['content']
                                if content is not None and content != "":  # Check for None and empty string
                                    full_response += content
                                    print(f"[LLAMA_ENGINE] Yielding content: {repr(content)} | Full response length: {len(full_response)}")
                                    yield {
                                        "content": content,
                                        "done": False
                                    }
                            elif 'role' in choice['delta']:
                                # Skip role updates in streaming
                                continue
                        elif 'message' in choice and 'content' in choice['message']:
                            # Handle non-streaming format
                            content = choice['message']['content']
                            if content:
                                full_response += content
                                print(f"[LLAMA_ENGINE] Yielding content (non-stream): {repr(content)}")
                                yield {
                                    "content": content,
                                    "done": False
                                }
                    elif 'content' in chunk:
                        # Handle direct content in chunk
                        content = chunk['content']
                        if content:
                            full_response += content
                            print(f"[LLAMA_ENGINE] Yielding direct content: {repr(content)}")
                            yield {
                                "content": content,
                                "done": False
                            }
                else:
                    # Handle if chunk is not a dict (fallback)
                    content_str = str(chunk)
                    if content_str and content_str not in ["None", "null", ""]:
                        full_response += content_str
                        print(f"[LLAMA_ENGINE] Yielding string chunk: {repr(content_str)}")
                        yield {
                            "content": content_str,
                            "done": False
                        }
            
            # Signal completion - THIS IS CRITICAL: Always send done: True
            print(f"[LLAMA_ENGINE] Stream completed. Full response length: {len(full_response)}, Total chunks: {chunk_count}")
            yield {
                "content": "",
                "done": True
            }
            
        except Exception as e:
            print(f"[LLAMA_ENGINE] CRITICAL ERROR during chat stream: {e}")
            import traceback
            traceback.print_exc()
            
            # Always send an error and done signal to prevent hanging
            error_message = f"Error during inference: {str(e)}"
            yield {
                "error": error_message,
                "done": True
            }

# Global instance
_llama_engine_instance = LocalLlamaEngine()

def get_llama_engine_instance():
    """
    Get the singleton LocalLlamaEngine instance.
    """
    return _llama_engine_instance