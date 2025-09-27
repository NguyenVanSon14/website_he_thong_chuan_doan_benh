# backend/du_doan/views_admin.py

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from du_doan.db import get_connection
from du_doan.utils import jwt_required  # dùng để đọc token -> payload (user_id, role_id)
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
import json
import datetime
from du_doan.db import get_connection
from du_doan.utils import admin_required

# Decorator kiểm tra quyền Admin
def admin_required(view_func):
    """
    Chỉ cho phép user có role_id = 1 (Admin) gọi API.
    Decorator này bọc quanh view, đồng thời bọc sẵn jwt_required để có payload.
    """
    @jwt_required
    def wrapper(request, *args, **kwargs):
        payload = getattr(request, "user_payload", {})
        if payload.get("role_id") != 1:
            return JsonResponse({"error": "Bạn không có quyền Admin"}, status=403)
        return view_func(request, *args, **kwargs)
    return wrapper

# Lấy danh sách user
@csrf_exempt  # API từ frontend -> tắt CSRF cho đơn giản (đang dùng JWT)
@admin_required
def list_users(request):
    """
    GET /api/admin/users/
    Trả về danh sách user (id, name, email, role_id, created_at).
    """
    if request.method != "GET":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)

    conn = cursor = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, name, email, role_id, created_at
            FROM users
            ORDER BY id DESC
        """)
        return JsonResponse({"data": cursor.fetchall()}, status=200)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
    finally:
        # Đóng cursor/connection an toàn
        try:
            if cursor: cursor.close()
        finally:
            if conn: conn.close()

# Xóa một user theo ID
@csrf_exempt
@admin_required
def delete_user(request, user_id: int):
    """
    DELETE /api/admin/users/<user_id>/delete/
    Xóa user theo ID (Admin mới được phép).
    """
    if request.method != "DELETE":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)

    conn = cursor = None
    try:
        conn = get_connection()
        cursor = conn.cursor()

        # (Tuỳ chọn) Không cho admin tự xóa chính mình
        payload = request.user_payload
        if payload.get("user_id") == user_id:
            return JsonResponse({"error": "Không thể tự xóa chính mình"}, status=400)

        # Thực thi xoá
        cursor.execute("DELETE FROM users WHERE id=%s", (user_id,))
        conn.commit()

        # Kiểm tra số hàng ảnh hưởng để biết có user đó không
        if cursor.rowcount == 0:
            return JsonResponse({"error": "Không tìm thấy user"}, status=404)

        return JsonResponse({"message": "Xóa user thành công"}, status=200)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
    finally:
        try:
            if cursor: cursor.close()
        finally:
            if conn: conn.close()

# Nâng quyền user thành Admin
@csrf_exempt
@admin_required
def promote_user(request, user_id: int):
    """
    PUT /api/admin/users/<user_id>/promote/
    Đặt role_id = 1 cho user có id tương ứng.
    """
    if request.method != "PUT":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)

    conn = cursor = None
    try:
        conn = get_connection()
        cursor = conn.cursor()

        # Cập nhật role_id = 1 (Admin)
        cursor.execute("UPDATE users SET role_id = 1 WHERE id=%s", (user_id,))
        conn.commit()

        if cursor.rowcount == 0:
            return JsonResponse({"error": "Không tìm thấy user"}, status=404)

        return JsonResponse({"message": "Đã nâng quyền Admin"}, status=200)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
    finally:
        try:
            if cursor: cursor.close()
        finally:
            if conn: conn.close()

# du_doan/views_admin.py


# =========================
#  A) CRUD DISEASES
# =========================

# GET /api/admin/diseases/  -> danh sách bệnh
@admin_required
def admin_list_diseases(request):
    if request.method != "GET":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)
    conn = get_connection(); cursor = conn.cursor()
    try:
        cursor.execute("SELECT id, name, description FROM diseases ORDER BY id DESC")
        rows = cursor.fetchall()
        return JsonResponse({"items": rows}, status=200)
    finally:
        cursor.close(); conn.close()

# POST /api/admin/diseases/ -> tạo bệnh
@csrf_exempt
@admin_required
def admin_create_disease(request):
    if request.method != "POST":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)
    data = json.loads(request.body.decode("utf-8"))
    name = data.get("name"); description = data.get("description") or ""
    if not name:
        return JsonResponse({"error": "Thiếu tên bệnh"}, status=400)
    conn = get_connection(); cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO diseases (name, description) VALUES (%s, %s)", (name, description))
        conn.commit()
        return JsonResponse({"message": "Tạo bệnh thành công"}, status=201)
    finally:
        cursor.close(); conn.close()

# PUT /api/admin/diseases/<id>/
@csrf_exempt
@admin_required
def admin_update_disease(request, disease_id):
    if request.method not in ["PUT", "PATCH"]:
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)
    data = json.loads(request.body.decode("utf-8"))
    name = data.get("name"); description = data.get("description") or ""
    if not name:
        return JsonResponse({"error": "Thiếu tên bệnh"}, status=400)
    conn = get_connection(); cursor = conn.cursor()
    try:
        cursor.execute("UPDATE diseases SET name=%s, description=%s WHERE id=%s", (name, description, disease_id))
        conn.commit()
        return JsonResponse({"message": "Cập nhật thành công"}, status=200)
    finally:
        cursor.close(); conn.close()

# DELETE /api/admin/diseases/<id>/
@csrf_exempt
@admin_required
def admin_delete_disease(request, disease_id):
    if request.method != "DELETE":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)
    conn = get_connection(); cursor = conn.cursor()
    try:
        # xóa mapping trước để tránh lỗi FK (nếu có)
        cursor.execute("DELETE FROM disease_symptoms WHERE disease_id=%s", (disease_id,))
        cursor.execute("DELETE FROM diseases WHERE id=%s", (disease_id,))
        conn.commit()
        return JsonResponse({"message": "Xóa bệnh thành công"}, status=200)
    finally:
        cursor.close(); conn.close()

# =========================
#  B) CRUD SYMPTOMS
# =========================

# GET /api/admin/symptoms/
@admin_required
def admin_list_symptoms(request):
    if request.method != "GET":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)
    conn = get_connection(); cursor = conn.cursor()
    try:
        cursor.execute("SELECT id, name FROM symptoms ORDER BY id DESC")
        rows = cursor.fetchall()
        return JsonResponse({"items": rows}, status=200)
    finally:
        cursor.close(); conn.close()

# POST /api/admin/symptoms/
@csrf_exempt
@admin_required
def admin_create_symptom(request):
    if request.method != "POST":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)
    data = json.loads(request.body.decode("utf-8"))
    name = data.get("name")
    if not name:
        return JsonResponse({"error": "Thiếu tên triệu chứng"}, status=400)
    conn = get_connection(); cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO symptoms (name) VALUES (%s)", (name,))
        conn.commit()
        return JsonResponse({"message": "Tạo triệu chứng thành công"}, status=201)
    finally:
        cursor.close(); conn.close()

# PUT /api/admin/symptoms/<id>/
@csrf_exempt
@admin_required
def admin_update_symptom(request, symptom_id):
    if request.method not in ["PUT", "PATCH"]:
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)
    data = json.loads(request.body.decode("utf-8"))
    name = data.get("name")
    if not name:
        return JsonResponse({"error": "Thiếu tên triệu chứng"}, status=400)
    conn = get_connection(); cursor = conn.cursor()
    try:
        cursor.execute("UPDATE symptoms SET name=%s WHERE id=%s", (name, symptom_id))
        conn.commit()
        return JsonResponse({"message": "Cập nhật thành công"}, status=200)
    finally:
        cursor.close(); conn.close()

# DELETE /api/admin/symptoms/<id>/
@csrf_exempt
@admin_required
def admin_delete_symptom(request, symptom_id):
    if request.method != "DELETE":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)
    conn = get_connection(); cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM disease_symptoms WHERE symptom_id=%s", (symptom_id,))
        cursor.execute("DELETE FROM symptoms WHERE id=%s", (symptom_id,))
        conn.commit()
        return JsonResponse({"message": "Xóa triệu chứng thành công"}, status=200)
    finally:
        cursor.close(); conn.close()

# =========================
#  C) MAPPING DISEASE <-> SYMPTOMS
# =========================

# GET /api/admin/mapping/<disease_id>/
@admin_required
def admin_get_mapping(request, disease_id):
    if request.method != "GET":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)
    conn = get_connection(); cursor = conn.cursor()
    try:
        # lấy danh sách symptom_id đang gán cho disease
        cursor.execute("SELECT symptom_id FROM disease_symptoms WHERE disease_id=%s", (disease_id,))
        rows = cursor.fetchall()
        symptom_ids = [r["symptom_id"] for r in rows]
        return JsonResponse({"symptom_ids": symptom_ids}, status=200)
    finally:
        cursor.close(); conn.close()

# POST /api/admin/mapping/<disease_id>/set/
@csrf_exempt
@admin_required
def admin_set_mapping(request, disease_id):
    if request.method != "POST":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)
    data = json.loads(request.body.decode("utf-8"))
    symptom_ids = data.get("symptom_ids", [])
    if not isinstance(symptom_ids, list):
        return JsonResponse({"error": "symptom_ids phải là list"}, status=400)

    conn = get_connection(); cursor = conn.cursor()
    try:
        # xóa mapping cũ
        cursor.execute("DELETE FROM disease_symptoms WHERE disease_id=%s", (disease_id,))
        # chèn mapping mới (bulk insert)
        if symptom_ids:
            values = [(disease_id, sid) for sid in symptom_ids]
            cursor.executemany("INSERT INTO disease_symptoms (disease_id, symptom_id) VALUES (%s, %s)", values)
        conn.commit()
        return JsonResponse({"message": "Đã lưu mapping"}, status=200)
    finally:
        cursor.close(); conn.close()


# =========================
#  D) DASHBOARD STATS
# =========================
@csrf_exempt
@admin_required
def get_dashboard_stats(request):
    """
    GET /api/admin/dashboard-stats/
    API tổng hợp tất cả dữ liệu cần thiết cho trang Dashboard của Admin.
    """
    if request.method != "GET":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)

    conn = None
    cursor = None
    try:
        conn = get_connection()
        cursor = conn.cursor()

        # 1. Lấy số liệu tổng quan (users, diseases, symptoms)
        cursor.execute("SELECT COUNT(id) as total FROM users")
        total_users = cursor.fetchone()['total']
        
        cursor.execute("SELECT COUNT(id) as total FROM diseases")
        total_diseases = cursor.fetchone()['total']

        cursor.execute("SELECT COUNT(id) as total FROM symptoms")
        total_symptoms = cursor.fetchone()['total']

        # 2. Lấy dữ liệu thống kê người dùng đăng ký trong 30 ngày qua
        thirty_days_ago = datetime.date.today() - datetime.timedelta(days=30)
        cursor.execute("""
            SELECT 
                DATE(created_at) AS registration_date, 
                COUNT(id) AS count
            FROM users
            WHERE created_at >= %s
            GROUP BY DATE(created_at)
            ORDER BY registration_date ASC
        """, (thirty_days_ago,))
        
        # Chuyển đổi datetime.date thành chuỗi string 'YYYY-MM-DD'
        user_registration_stats = [
            {
                "date": row['registration_date'].strftime('%Y-%m-%d'),
                "count": row['count']
            } 
            for row in cursor.fetchall()
        ]

        # 3. Lấy 5 người dùng đăng ký gần đây nhất
        cursor.execute("""
            SELECT id, name, email, created_at
            FROM users
            ORDER BY created_at DESC
            LIMIT 5
        """)
        recent_users = cursor.fetchall()

        # 4. Tổng hợp và trả về kết quả
        response_data = {
            "totals": {
                "users": total_users,
                "diseases": total_diseases,
                "symptoms": total_symptoms,
            },
            "user_chart_data": user_registration_stats,
            "recent_users": recent_users
        }
        
        return JsonResponse(response_data, status=200, safe=False)

    except Exception as e:
        import traceback
        traceback.print_exc()
        return JsonResponse({"error": str(e)}, status=500)
    finally:
        if cursor: cursor.close()
        if conn: conn.close()