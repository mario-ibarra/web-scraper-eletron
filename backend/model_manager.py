# backend/model_manager.py
import os
import json
from pathlib import Path
from typing import Dict, Any

class ModelManager:
    def __init__(self, base_dir: str = None):
        self.base_dir = Path(base_dir) if base_dir else Path(__file__).parent
        self.models_dir = self.base_dir / "models"
        self.metadata_file = self.models_dir / "local_models.json"
        
        self.models_dir.mkdir(parents=True, exist_ok=True)
    
    def get_local_models_status(self) -> Dict[str, Any]:
        """
        Reads the metadata file AND scans the models directory for .gguf files.
        Any .gguf file found that isn't in the manifest will be auto-added.
        """
        # Load existing metadata if available
        metadata = {}
        if self.metadata_file.exists():
            try:
                with open(self.metadata_file, 'r') as f:
                    metadata = json.load(f)
            except json.JSONDecodeError:
                print(f"Warning: Could not parse {self.metadata_file}, starting fresh")
                metadata = {}
        
        # Update status of models in metadata
        for model_id, model_info in metadata.items():
            model_path = self.models_dir / model_info["path"]
            metadata[model_id]["full_path"] = model_path.resolve().as_posix()
            
            if model_path.exists() and model_path.is_file():
                 metadata[model_id]["downloaded"] = True
                 metadata[model_id]["size_on_disk"] = model_path.stat().st_size
            else:
                 metadata[model_id]["downloaded"] = False

        # Scan for .gguf files not in manifest
        existing_paths = {info.get("path") for info in metadata.values()}
        
        for gguf_file in self.models_dir.glob("*.gguf"):
            if gguf_file.name not in existing_paths:
                # Auto-add this model to the list
                model_id = gguf_file.stem  # filename without extension
                print(f"[ModelManager] Found new model not in manifest: {gguf_file.name}")
                metadata[model_id] = {
                    "id": model_id,
                    "name": gguf_file.name,
                    "path": gguf_file.name,
                    "full_path": gguf_file.resolve().as_posix(),
                    "size": gguf_file.stat().st_size,
                    "size_on_disk": gguf_file.stat().st_size,
                    "downloaded": True,
                    "downloadUrl": "",
                    "description": f"Imported model: {gguf_file.name}"
                }

        # Filter to only return models that actually exist (downloaded = True)
        available_models = {
            k: v for k, v in metadata.items() 
            if v.get("downloaded", False)
        }
        
        return available_models

# Note: We are not including the other download/delete methods here
# as they are not relevant to the current fix. If you have them in your
# file, you can leave them as they are.