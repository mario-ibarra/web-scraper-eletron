# backend/model_manager.py
import os
import json
import shutil
from pathlib import Path
import requests
from typing import Dict, Any

class ModelManager:
    def __init__(self, base_dir: str = None):
        self.base_dir = Path(base_dir) if base_dir else Path(__file__).parent
        self.models_dir = self.base_dir / "models"
        self.cache_dir = self.models_dir / "cache"
        self.metadata_file = self.models_dir / "local_models.json"
        
        # Create directories if they don't exist
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        
        # Initialize metadata file if it doesn't exist
        if not self.metadata_file.exists():
            self._create_default_metadata()
    
    def _create_default_metadata(self):
        """Create default model metadata file"""
        default_metadata = {
            "tinyllama": {
                "id": "tinyllama",
                "name": "TinyLlama",
                "path": "tinyllama.gguf",
                "size": 700000000,
                "downloaded": False,
                "downloadUrl": "https://huggingface.co/TheBloke/TinyLlama-1.1B-Chat-v1.0-GGUF/resolve/main/tinyllama-1.1b-chat-v1.0.Q4_K_M.gguf",
                "description": "A compact 1.1B parameter model optimized for chat tasks. Fast and efficient for local inference."
            },
            "llama3": {
                "id": "llama3",
                "name": "Llama 3 8B",
                "path": "llama3-8b.gguf",
                "size": 4600000000,
                "downloaded": False,
                "downloadUrl": "https://huggingface.co/QuantFactory/Meta-Llama-3-8B-Instruct-GGUF/resolve/main/Meta-Llama-3-8B-Instruct.Q4_K_M.gguf",
                "description": "Meta's Llama 3 8B model optimized for instruction following and chat tasks."
            }
        }
        self._save_metadata(default_metadata)
    
    def get_model_metadata(self) -> Dict[str, Any]:
        """Get all model metadata"""
        if not self.metadata_file.exists():
            return {}
        
        with open(self.metadata_file, 'r') as f:
            metadata = json.load(f)
        
        # Check if models are actually downloaded
        for model_id, model_info in metadata.items():
            model_path = self.cache_dir / model_info["path"]
            metadata[model_id]["downloaded"] = model_path.exists()
        
        return metadata
    
    def _save_metadata(self, metadata: Dict[str, Any]):
        """Save model metadata to file"""
        with open(self.metadata_file, 'w') as f:
            json.dump(metadata, f, indent=2)
    
    def download_model(self, model_id: str) -> bool:
        """Download a model by ID"""
        metadata = self.get_model_metadata()
        if model_id not in metadata:
            return False
        
        model_info = metadata[model_id]
        if not model_info.get("downloadUrl"):
            return False
        
        model_path = self.cache_dir / model_info["path"]
        
        try:
            # Download the model file
            response = requests.get(model_info["downloadUrl"], stream=True)
            response.raise_for_status()
            
            with open(model_path, 'wb') as f:
                for chunk in response.iter_content(chunk_size=8192):
                    f.write(chunk)
            
            # Update metadata
            metadata[model_id]["downloaded"] = True
            self._save_metadata(metadata)
            
            return True
        except Exception as e:
            print(f"Error downloading model {model_id}: {e}")
            return False
    
    def delete_model(self, model_id: str) -> bool:
        """Delete a downloaded model"""
        metadata = self.get_model_metadata()
        if model_id not in metadata:
            return False
        
        model_info = metadata[model_id]
        model_path = self.cache_dir / model_info["path"]
        
        try:
            if model_path.exists():
                model_path.unlink()
            
            # Update metadata
            metadata[model_id]["downloaded"] = False
            self._save_metadata(metadata)
            
            return True
        except Exception as e:
            print(f"Error deleting model {model_id}: {e}")
            return False
    
    def set_active_model(self, model_id: str) -> bool:
        """Set the active model (placeholder for now)"""
        metadata = self.get_model_metadata()
        if model_id not in metadata:
            return False
        
        # In a real implementation, you would configure the inference engine here
        return True
    
    def get_active_model(self) -> str:
        """Get the currently active model (placeholder)"""
        # This would return the currently configured model
        return "tinyllama"  # Default for now

# Global instance
model_manager = ModelManager()