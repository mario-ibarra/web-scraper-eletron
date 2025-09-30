import os
import requests
from pathlib import Path
import threading
from typing import Callable, Optional

class ModelDownloadManager:
    def __init__(self, download_dir: str):
        self.download_dir = Path(download_dir)
        self.download_dir.mkdir(exist_ok=True)
        self.active_downloads = {}
    
    def download_model(self, url: str, filename: str, progress_callback: Optional[Callable] = None):
        """Download a model file with progress tracking"""
        file_path = self.download_dir / filename
        
        def download():
            try:
                response = requests.get(url, stream=True)
                response.raise_for_status()
                
                total_size = int(response.headers.get('content-length', 0))
                downloaded = 0
                
                with open(file_path, 'wb') as f:
                    for chunk in response.iter_content(chunk_size=8192):
                        if chunk:
                            f.write(chunk)
                            downloaded += len(chunk)
                            if progress_callback and total_size > 0:
                                progress = (downloaded / total_size) * 100
                                progress_callback(filename, progress)
                
                print(f"[DOWNLOAD] Model downloaded to: {file_path}")
                return str(file_path)
            except Exception as e:
                print(f"[DOWNLOAD] Error downloading {filename}: {e}")
                if file_path.exists():
                    file_path.unlink()
                return None
        
        thread = threading.Thread(target=download)
        thread.start()
        return thread