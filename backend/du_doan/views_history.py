from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from du_doan.db import get_connection
from du_doan.utils import jwt_optional
import csv, io

@csrf_exempt
@jwt_optional
def history(request):
    conn = cur = None
    try:
        uid = int(getattr(request, "user_payload", {}).get("user_id", 0) or 0)
        anon_key = (request.headers.get("X-Client-Id", "") or "")[:64]
        limit = int(request.GET.get("limit", 20))
        offset = int(request.GET.get("offset", 0))

        conn = get_connection(); cur = conn.cursor()
        if uid > 0:
            cur.execute("""
              SELECT p.id, d.name AS disease, p.probability, p.result, p.predicted_at
              FROM predictions p JOIN diseases d ON d.id = p.disease_id
              WHERE p.user_id = %s
              ORDER BY p.predicted_at DESC
              LIMIT %s OFFSET %s
            """, (uid, limit, offset))
        else:
            cur.execute("""
              SELECT p.id, d.name AS disease, p.probability, p.result, p.predicted_at
              FROM predictions p JOIN diseases d ON d.id = p.disease_id
              WHERE p.anon_key = %s
              ORDER BY p.predicted_at DESC
              LIMIT %s OFFSET %s
            """, (anon_key, limit, offset))

        return JsonResponse({"data": cur.fetchall()})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
    finally:
        try: cur and cur.close()
        except: pass
        try: conn and conn.close()
        except: pass


@csrf_exempt
@jwt_optional
def export_csv(request):
    conn = cur = None
    try:
        uid = int(getattr(request, "user_payload", {}).get("user_id", 0) or 0)
        anon_key = (request.headers.get("X-Client-Id", "") or "")[:64]

        conn = get_connection(); cur = conn.cursor()
        if uid > 0:
            cur.execute("""
              SELECT d.name AS disease, p.probability, p.result, p.predicted_at
              FROM predictions p JOIN diseases d ON d.id = p.disease_id
              WHERE p.user_id = %s ORDER BY p.predicted_at DESC
            """,(uid,))
        else:
            cur.execute("""
              SELECT d.name AS disease, p.probability, p.result, p.predicted_at
              FROM predictions p JOIN diseases d ON d.id = p.disease_id
              WHERE p.anon_key = %s ORDER BY p.predicted_at DESC
            """,(anon_key,))

        rows = cur.fetchall()
        out = io.StringIO(); w = csv.writer(out)
        w.writerow(["disease","probability","result","predicted_at"])
        for r in rows:
            w.writerow([r["disease"], r["probability"], r["result"], r["predicted_at"]])

        resp = HttpResponse(out.getvalue(), content_type="text/csv; charset=utf-8")
        resp["Content-Disposition"] = 'attachment; filename="predictions.csv"'
        return resp
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
    finally:
        try: cur and cur.close()
        except: pass
        try: conn and conn.close()
        except: pass
