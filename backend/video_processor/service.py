import sys
import json
import traceback
from video_processor.downloader import download_youtube_video
from video_processor.transcriber import transcribe_audio
from video_processor.summarizer import summarize_text
from video_processor.utils import get_temp_path
import ffmpeg
import os

def send_message(type_, data):
    """Send structured messages to Electron"""
    message = {"type": type_, "data": data}
    print(json.dumps(message))
    sys.stdout.flush()

def process_video(input_data):
    """Main video processing function"""
    try:
        video_path = input_data.get("videoPath")
        is_youtube = input_data.get("isYoutube", False)
        
        if not video_path:
            raise ValueError("No video path provided")

        send_message("progress", {"step": "starting", "message": "Starting video processing...", "percent": 0})

        # Handle YouTube download
        if is_youtube:
            send_message("progress", {"step": "downloading", "message": "Downloading YouTube video...", "percent": 10})
            video_path = download_youtube_video(video_path, get_temp_path())

        # Extract audio
        send_message("progress", {"step": "extracting", "message": "Extracting audio...", "percent": 30})
        audio_path = get_temp_path(".wav")
        stream = ffmpeg.input(video_path)
        stream = ffmpeg.output(stream, audio_path)
        ffmpeg.run(stream, overwrite_output=True, quiet=True)

        # Transcribe audio
        send_message("progress", {"step": "transcribing", "message": "Transcribing audio (this may take a while)...", "percent": 50})
        transcript = transcribe_audio(audio_path)

        # Generate summary
        send_message("progress", {"step": "summarizing", "message": "Generating summary...", "percent": 80})
        summary = summarize_text(transcript)

        # Extract video title (simple approach)
        video_title = "Video Summary"
        if is_youtube:
            # You could extract actual title from yt-dlp info
            video_title = "YouTube Video Summary"
        else:
            video_title = os.path.basename(video_path).split('.')[0] or "Video Summary"

        send_message("progress", {"step": "complete", "message": "Processing complete!", "percent": 100})
        
        # Send final result
        send_message("complete", {
            "summary": summary,
            "transcript": transcript[:1000] + "..." if len(transcript) > 1000 else transcript,
            "title": video_title,
            "videoPath": video_path
        })

    except Exception as e:
        error_msg = f"Video processing failed: {str(e)}"
        print(f"[ERROR] {error_msg}", file=sys.stderr)
        traceback.print_exc()
        send_message("error", {"error": error_msg, "details": str(e)})

if __name__ == "__main__":
    try:
        # Read input from stdin
        input_line = sys.stdin.readline()
        input_data = json.loads(input_line)
        process_video(input_data)
    except Exception as e:
        send_message("error", {"error": f"Failed to parse input: {str(e)}"})