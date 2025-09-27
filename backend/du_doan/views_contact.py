# du_doan/views_contact.py
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json

@csrf_exempt
def submit_contact(request):
    if request.method != "POST":
        return JsonResponse({"error": "Chỉ hỗ trợ POST"}, status=405)

    try:
        data = json.loads(request.body.decode("utf-8"))
        name = data.get("name")
        email = data.get("email")
        message = data.get("message")

        # TODO: bạn có thể lưu vào DB hoặc gửi email
        print("📩 Contact:", name, email, message)

        return JsonResponse({"success": True, "msg": "Cảm ơn bạn đã liên hệ!"})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=400)
