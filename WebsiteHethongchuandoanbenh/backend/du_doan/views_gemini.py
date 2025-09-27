# backend/du_doan/views_test.py
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
import os
from google import genai


# Dùng client đã chuẩn hoá trong ai_gemini (nếu bạn đã có file này)
try:
    from du_doan.ai_gemini import get_client
    MODEL_ENV = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
except Exception:
    # Fallback nếu bạn chưa có ai_gemini.py
    from google import genai
    def get_client():
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError("Thiếu GEMINI_API_KEY trong .env")
        return genai.Client(api_key=api_key)
    MODEL_ENV = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

@csrf_exempt
def test_gemini(request):
    """
    Gọi thử Gemini. Trả JSON:
    { ok: true, model: ..., reply: "..."} hoặc { ok: false, error: "..." }
    """
    try:
        # Kiểm tra API key
        if not os.getenv("GEMINI_API_KEY"):
            return JsonResponse({"ok": False, "error": "Thiếu GEMINI_API_KEY trong .env"}, status=500)

        client = get_client()
        # Prompt rất ngắn để test nhanh
        res = client.models.generate(
            model=MODEL_ENV,
            contents=[{"role": "user", "parts": [{"text": "Trả lời đúng 1 từ: pong"}]}],
            config={"max_output_tokens": 16, "temperature": 0}
        )

        # Lấy text theo SDK mới
        reply = getattr(res, "output_text", "") or (
            res.candidates[0].content.parts[0].text if getattr(res, "candidates", None) else ""
        )

        return JsonResponse({"ok": True, "model": MODEL_ENV, "reply": reply.strip()})
    except Exception as e:
        import traceback; traceback.print_exc()
        return JsonResponse({"ok": False, "error": str(e)}, status=500)
