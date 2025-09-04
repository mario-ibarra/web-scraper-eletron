from ollama_agent import query_ollama

def summarize_text(text: str) -> str:
    prompt = f"Summarize this video transcript:\n\n{text}"
    response = query_ollama(prompt)
    return response.strip()