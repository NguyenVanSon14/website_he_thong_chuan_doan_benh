from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from du_doan.db import get_connection
from du_doan.utils import jwt_required

@csrf_exempt
@jwt_required
def du_doan_benh(request):
    if request.method != "POST":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)

    conn = cur = None
    try:
        data = json.loads(request.body or "{}")
        # nhận cả 2 kiểu: tên và id
        trieu_chung = data.get("trieu_chung", []) or []
        trieu_chung_ids = data.get("trieu_chung_ids", []) or []

        # === Demo ML (thay bằng model thật nếu có) ===
        disease_id = 1
        benh = "Cảm cúm"
        ty_le = 85.0             # % (0-100)
        ket_qua = "Có nguy cơ"

        user_id = int(request.user_payload.get("user_id", 0) or 0)
        if user_id <= 0:
            return JsonResponse({"error": "Bạn cần đăng nhập để lưu lịch sử"}, status=401)

        conn = get_connection(); cur = conn.cursor()
        cur.execute(
            "INSERT INTO predictions (user_id, disease_id, probability, result) VALUES (%s,%s,%s,%s)",
            (user_id, disease_id, ty_le, ket_qua),
        )
        conn.commit()

        # >>> Quan trọng: trả về dạng items mà frontend đang đọc
        items = [{
            "disease": benh,
            "probability": ty_le / 100.0,  # Predict.jsx nhân 100 để vẽ vòng tròn
            "summary": ket_qua
        }]
        return JsonResponse({"items": items})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
    finally:
        try: cur and cur.close()
        except: pass
        try: conn and conn.close()
        except: pass
