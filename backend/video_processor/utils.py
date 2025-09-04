import tempfile
import os

def get_temp_path(suffix="") -> str:
    return os.path.join(tempfile.gettempdir(), f"video_summary_{os.getpid()}{suffix}")