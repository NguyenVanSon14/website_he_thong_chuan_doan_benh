# backend/du_doan/views_ai.py
import json
import os
import traceback
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

# --------- Cấu hình ---------
MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
API_KEY = os.getenv("GEMINI_API_KEY")

SYS_INSTRUCTIONS = (
    "Bạn là trợ lý sức khỏe phổ thông. Bạn KHÔNG chẩn đoán hay kê toa. "
    "Nếu thông tin chưa đủ, hãy hỏi lại 2–3 câu ngắn, tập trung: thời gian, vị trí, mức độ, "
    "yếu tố làm nặng/giảm, triệu chứng đi kèm, bệnh nền/thuốc gần đây. "
    "Khi đã đủ dữ liệu, trình bày khả năng PHỔ BIẾN (dùng từ 'có thể', 'khả năng'), cách theo dõi, "
    "mẹo an toàn, và DẤU HIỆU cần đi khám ngay."
)

# --------- Prompt builder (yêu cầu trả JSON thuần) ---------
def _wrap_for_json(user_input: str, history: list) -> str:
    hist_lines = []
    for m in history or []:
        role = (m.get("role") or "user").strip().lower()
        content = (m.get("content") or "").replace("\n", " ").strip()
        if content:
            hist_lines.append(f"{role.upper()}: {content}")
    hist_txt = "\n".join(hist_lines[-10:]) if hist_lines else "(trống)"

    # YÊU CẦU: chỉ trả JSON hợp lệ, không code block, không chữ thừa
    return f"""
{SYS_INSTRUCTIONS}

HỘI THOẠI TRƯỚC:
{hist_txt}

ĐẦU VÀO NGƯỜI DÙNG: "{user_input}"

NHIỆM VỤ:
1) Trả lời rõ ràng, lịch sự, không khẳng định chẩn đoán.
2) Nếu thiếu dữ kiện, đưa 2–3 câu hỏi tiếp theo để làm rõ.
3) TRẢ VỀ JSON THUẦN (KHÔNG markdown/code block) theo mẫu:

{{ 
  "answer": "<đoạn trả lời ngắn gọn, có thể dùng bullet Markdown>",
  "followups": ["<câu hỏi 1>", "<câu hỏi 2>", "<câu hỏi 3>"]
}}
""".strip()

# --------- Fallback follow-ups nếu parse lỗi ---------
def _fallback_followups(user_input: str) -> list:
    s = (user_input or "").lower()
    out = []
    if any(k in s for k in ["đau", "nhức", "mỏi"]):
        out += [
            "Đau ở vị trí nào và mức độ 1–10 là bao nhiêu?",
            "Đau xuất hiện từ khi nào, liên tục hay từng đợt?",
            "Có yếu tố làm tăng/giảm đau (vận động, nghỉ ngơi, thuốc)?",
        ]
    if any(k in s for k in ["sốt", "nhiệt", "nóng"]):
        out += [
            "Nhiệt độ cao nhất đo được là bao nhiêu và kéo dài bao lâu?",
            "Ngoài sốt có kèm ho/đau họng/đau đầu/đau mỏi người không?",
            "Gần đây có tiếp xúc người bệnh/đi xa/ăn đồ lạ không?",
        ]
    if not out:
        out = [
            "Triệu chứng xuất hiện từ khi nào và thay đổi ra sao?",
            "Vị trí/mức độ/tần suất triệu chứng cụ thể thế nào?",
            "Có triệu chứng kèm theo hoặc bệnh nền/thuốc đang dùng?",
        ]
    # tối đa 3 câu
    return out[:3]

# --------- Parse JSON trả về từ mô hình ---------
def _parse_json(maybe_json: str, user_input: str) -> dict:
    try:
        data = json.loads(maybe_json)
        ans = (data.get("answer") or "").strip()
        fu = data.get("followups") or []
        fu = [str(x).strip() for x in fu if str(x).strip()]
        if not ans:
            ans = (
                "Mình chưa đủ dữ kiện để đi sâu. "
                "Bạn mô tả rõ thời gian, vị trí, mức độ và triệu chứng kèm theo nhé."
            )
        if not fu:
            fu = _fallback_followups(user_input)
        return {"answer": ans, "followups": fu[:3]}
    except Exception:
        # Nếu mô hình không tuân thủ JSON ⇒ trả raw + followups mặc định
        return {
            "answer": (maybe_json or "Mình chưa đủ dữ kiện để tư vấn rõ.").strip(),
            "followups": _fallback_followups(user_input),
        }

# --------- Gọi Gemini (SDK ổn định: google-generativeai) ---------
def _call_gemini(prompt_text: str) -> dict:
    if not API_KEY:
        raise RuntimeError("Thiếu GEMINI_API_KEY trong .env (backend).")

    try:
        # pip install google-generativeai
        import google.generativeai as genai
        genai.configure(api_key=API_KEY)
        model = genai.GenerativeModel(MODEL)
        resp = model.generate_content(prompt_text)
        text = getattr(resp, "text", "") or ""
        if text:
            return {"ok": True, "text": text}
    except Exception:
        print("[AI] google-generativeai failed:\n", traceback.format_exc())

    return {"ok": False, "text": ""}

# --------- API ---------
@csrf_exempt
def ask(request):
    """
    POST /api/ai/ask/
    body:
      {
        "prompt": "người dùng hỏi",
        "history": [{"role":"user|assistant","content":"..."}, ...]   # optional
      }

    response: { "answer": str, "followups": [str, ...] }
    """
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        body = json.loads(request.body.decode("utf-8") or "{}")
    except Exception:
        body = {}

    prompt = (body.get("prompt") or "").strip()
    history = body.get("history") or []
    if not prompt:
        return JsonResponse({"error": "Thiếu prompt"}, status=400)

    try:
        prompt_text = _wrap_for_json(prompt, history)
        res = _call_gemini(prompt_text)
        if not res["ok"]:
            # luôn trả 200 để FE không hiện lỗi đỏ – UX tốt hơn
            return JsonResponse(
                {
                    "answer": (
                        "Xin lỗi, mình chưa thể trả lời. "
                        "Bạn mô tả rõ hơn thời gian, vị trí, mức độ, yếu tố làm nặng/giảm và triệu chứng kèm theo nhé."
                    ),
                    "followups": _fallback_followups(prompt),
                },
                status=200,
            )

        parsed = _parse_json(res["text"], prompt)
        return JsonResponse(parsed, status=200)

    except Exception:
        print("[AI] ERROR:", traceback.format_exc())
        return JsonResponse(
            {
                "answer": (
                    "Xin lỗi, mình không thể đưa ra chẩn đoán. "
                    "Hãy mô tả rõ thời gian, vị trí, mức độ, yếu tố làm nặng/giảm và triệu chứng kèm theo nhé."
                ),
                "followups": _fallback_followups(prompt),
            },
            status=200,
        )

@csrf_exempt
def ping(request):
    # Dùng để test nhanh FE/Proxy/Header
    return JsonResponse({"ok": True})
