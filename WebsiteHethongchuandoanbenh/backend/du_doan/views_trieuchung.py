from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from du_doan.db import get_connection
from du_doan.utils import jwt_optional  # đổi import

@csrf_exempt
@jwt_optional  # đổi decorator
def danh_sach_trieuchung(request):
    conn = None
    cursor = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM symptoms")
        rows = cursor.fetchall()
        return JsonResponse({"data": rows})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
    finally:
        if cursor:
            try: cursor.close()
            except Exception: pass
        if conn:
            try: conn.close()
            except Exception: pass
