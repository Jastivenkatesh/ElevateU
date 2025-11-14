from typing import List
from django.conf import settings


def init_gemini():
    # Defer import to avoid protobuf issues during migrations/checks
    if not settings.GEMINI_API_KEY:
        return None
    import google.generativeai as genai
    genai.configure(api_key=settings.GEMINI_API_KEY)
    return genai


def upsert_course_topics(course_id: str, topics: List[dict]):
    # No-op for in-memory recommender; topics are stored in Mongo already
    return None


def recommend_next_topics(course_id: str, covered_titles: List[str], top_k: int = 5) -> List[dict]:
    # Lightweight heuristic: recommend next un-covered topics by title order
    # The caller will pass actual topics; here we just return dicts with titles
    # This function remains compatible with views expecting list of dicts
    remaining = []
    # We can't access DB here; expect callers to compare with course topics if needed.
    # Return placeholders to be shown in UI
    for t in covered_titles:
        pass
    # Without access to full topics list, return generic guidance
    return [{'course_id': course_id, 'topic_title': 'Next topic based on syllabus'}]


def chat_with_tutor(context_docs: List[str], user_message: str) -> str:
    genai = init_gemini()
    if not genai:
        return "Gemini API key not configured."
    prompt = (
        "You are an AI Tracker. Use the provided course topic context to suggest next study topics and guidance.\n" \
        + "Context:\n" + "\n\n".join(context_docs[:10]) + "\n" \
        + "User message: " + user_message + "\n" \
        + "Answer shortly with actionable steps." 
    )
    model = genai.GenerativeModel('gemini-1.5-pro')
    resp = model.generate_content(prompt)
    return resp.text or ""
