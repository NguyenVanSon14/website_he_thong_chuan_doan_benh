import json, logging
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Count
from .models import Symptom, Disease, DiseaseSymptom, Prediction

log = logging.getLogger(__name__)

# GET /api/trieuchung/
def trieuchung(request):
    qs = Symptom.objects.order_by("-popularity", "name").values("id", "name")[:500]
    return JsonResponse(list(qs), safe=False)

# GET /api/benh/ (tuỳ chọn)
def benh(request):
    qs = Disease.objects.order_by("-popularity", "name").values("id", "name")[:500]
    return JsonResponse(list(qs), safe=False)

# POST /api/du-doan/
@csrf_exempt
def du_doan(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        data = json.loads(request.body.decode("utf-8") or "{}")
    except Exception:
        data = {}

    # FE có thể gửi một trong các field dưới đây
    names = data.get("trieu_chung") or data.get("symptomsText") or []
    ids   = data.get("trieu_chung_ids") or data.get("symptoms") or []

    if not names and not ids:
        return JsonResponse({"error": "Thiếu triệu chứng"}, status=400)

    # Map tên -> id (nếu FE gửi tên)
    if names and not ids:
        ids = list(Symptom.objects.filter(name__in=names).values_list("id", flat=True))

    if not ids:
        return JsonResponse({"error": "Không tìm thấy triệu chứng hợp lệ"}, status=400)

    # Tìm các bệnh có liên kết với các symptom_id được chọn và đếm số match
    links = (DiseaseSymptom.objects
             .filter(symptom_id__in=ids)
             .values("disease_id")
             .annotate(matches=Count("id"))
             .order_by("-matches"))

    if not links:
        return JsonResponse({"items": []})

    disease_ids = [l["disease_id"] for l in links]
    totals_map = dict(
        DiseaseSymptom.objects
        .filter(disease_id__in=disease_ids)
        .values("disease_id")
        .annotate(total=Count("id"))
        .values_list("disease_id", "total")
    )
    disease_name = dict(Disease.objects.filter(id__in=disease_ids).values_list("id", "name"))

    scored = []
    for l in links:
        did = l["disease_id"]
        matches = l["matches"]
        total = max(1, totals_map.get(did, 1))
        prob = matches / total  # 0..1
        scored.append({
            "disease_id": did,
            "disease": disease_name.get(did, f"Disease #{did}"),
            "probability": round(prob, 4),
            "summary": f"Khớp {matches}/{total} triệu chứng."
        })

    scored.sort(key=lambda x: x["probability"], reverse=True)
    topk = scored[:3]

    # Lưu lịch sử (tránh lỗi 1364: luôn truyền probability)
    try:
        user_id = int(data.get("user_id") or 1)  # nếu có đăng nhập thì lấy user id thật
        if topk:
            Prediction.objects.create(
                user_id=user_id,
                disease_id=topk[0]["disease_id"],
                probability=float(topk[0]["probability"]),  # NOT NULL
                result="OK",
            )
    except Exception as e:
        log.exception("Save prediction failed: %s", e)

    return JsonResponse({"items": topk})
