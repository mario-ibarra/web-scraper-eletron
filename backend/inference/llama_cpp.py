# backend/inference/llama_cpp.py
import os
import sys
from pathlib import Path
from typing import Dict, Any, List

class LlamaCppEngine:
    def __init__(self, models_base_path: str):
        self.models_base_path = Path(models_base_path)
        self.cache_path = self.models_base_path / "cache"
        
    def is_available(self) -> bool:
        """Check if llama.cpp can be used (placeholder)"""
        return True
    
    def list_models(self) -> Dict[str, Any]:
        """List available local models"""
        models = []
        
        if not self.cache_path.exists():
            return {"models": []}
        
        # Look for GGUF files
        for file_path in self.cache_path.glob("*.gguf"):
            stat = file_path.stat()
            models.append({
                "name": file_path.name,
                "model": file_path.stem,
                "size": stat.st_size,
                "modified_at": stat.st_mtime,
                "path": str(file_path.relative_to(self.models_base_path))
            })
        
        return {"models": models}

# Global instance
llama_engine = None

def initialize_llama_engine(models_base_path: str):
    """Initialize the llama.cpp engine"""
    global llama_engine
    try:
        llama_engine = LlamaCppEngine(models_base_path)
        return llama_engine.is_available()
    except Exception as e:
        print(f"[LLAMA_ENGINE] Failed to initialize: {e}")
        return False

def get_llama_engine():
    """Get the initialized llama.cpp engine"""
    global llama_engine
    return llama_engine