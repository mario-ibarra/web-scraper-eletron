# backend/model_manager.py
import os
import json
from pathlib import Path
import requests
from typing import Dict, Any

class ModelManager:
    def __init__(self, base_dir: str = None):
        self.base_dir = Path(base_dir) if base_dir else Path(__file__).parent
        self.models_dir = self.base_dir / "models"
        self.metadata_file = self.models_dir / "local_models.json"
        
        self.models_dir.mkdir(parents=True, exist_ok=True)
    
    def get_local_models_status(self) -> Dict[str, Any]:
        """
        Reads the metadata file and checks the filesystem to see which models are actually downloaded.
        """
        if not self.metadata_file.exists():
            print(f"Error: Metadata file not found at {self.metadata_file}")
            return {}
        
        with open(self.metadata_file, 'r') as f:
            metadata = json.load(f)
        
        for model_id, model_info in metadata.items():
            model_path = self.models_dir / model_info["path"]
            
            # --- THIS IS THE FIX ---
            # Instead of str(model_path.resolve()), we use .as_posix()
            # This converts "D:\path\to\model" into "D:/path/to/model",
            # which is universally understood by file systems and libraries.
            metadata[model_id]["full_path"] = model_path.resolve().as_posix()
            
            if model_path.exists() and model_path.is_file():
                 metadata[model_id]["downloaded"] = True
                 metadata[model_id]["size_on_disk"] = model_path.stat().st_size
            else:
                 metadata[model_id]["downloaded"] = False

        return metadata

# Note: We are not including the other download/delete methods here
# as they are not relevant to the current fix. If you have them in your
# file, you can leave them as they are.