from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from du_doan.db import get_connection
from du_doan.utils import hash_password, generate_jwt, jwt_required, send_welcome_email


# ✅ ĐĂNG KÝ USER
@csrf_exempt
def register(request):
    if request.method != "POST":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)

    conn = None
    cursor = None
    try:
        if not request.body:
            return JsonResponse({"error": "Request body rỗng"}, status=400)

        try:
            data = json.loads(request.body.decode("utf-8"))
        except json.JSONDecodeError:
            return JsonResponse({"error": "Body không phải JSON hợp lệ"}, status=400)

        name, email, password = data.get("name"), data.get("email"), data.get("password")
        if not name or not email or not password:
            return JsonResponse({"error": "Thiếu thông tin"}, status=400)

        conn = get_connection()
        cursor = conn.cursor()

        # ✅ Kiểm tra email đã tồn tại
        cursor.execute("SELECT id FROM users WHERE email=%s", (email,))
        if cursor.fetchone():
            return JsonResponse({"error": "Email đã tồn tại"}, status=400)

        # ✅ Lưu user mới
        cursor.execute(
            "INSERT INTO users (name,email,password,role_id) VALUES (%s,%s,%s,%s)",
            (name, email, hash_password(password), 2)
        )
        conn.commit()

        # ✅ Gửi email chào mừng
        send_welcome_email(email, name)

        return JsonResponse({"message": "Đăng ký thành công. Vui lòng kiểm tra email!"}, status=201)

    except Exception as e:
        import traceback; traceback.print_exc()
        return JsonResponse({"error": str(e)}, status=500)
    finally:
        if cursor: cursor.close()
        if conn: conn.close()


# ✅ ĐĂNG NHẬP USER
@csrf_exempt
def login(request):
    if request.method != "POST":
        return JsonResponse({"error": "Phương thức không hợp lệ"}, status=405)

    conn = None
    cursor = None
    try:
        if not request.body:
            return JsonResponse({"error": "Request body rỗng"}, status=400)

        try:
            data = json.loads(request.body.decode("utf-8"))
        except json.JSONDecodeError:
            return JsonResponse({"error": "Body không phải JSON hợp lệ"}, status=400)

        email, password = data.get("email"), data.get("password")
        if not email or not password:
            return JsonResponse({"error": "Thiếu email hoặc password"}, status=400)

        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE email=%s", (email,))
        user = cursor.fetchone()

        if not user:
            return JsonResponse({"error": "Tài khoản không tồn tại"}, status=401)

        if user["password"] != hash_password(password):
            return JsonResponse({"error": "Sai mật khẩu"}, status=401)

        token = generate_jwt(user["id"], user["email"], user["role_id"])

        return JsonResponse({
            "message": "Đăng nhập thành công",
            "token": token,
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"],
                "role_id": user["role_id"]
            }
        })

    except Exception as e:
        import traceback; traceback.print_exc()
        return JsonResponse({"error": str(e)}, status=500)
    finally:
        if cursor: cursor.close()
        if conn: conn.close()


# ✅ LẤY THÔNG TIN USER (ME)
@jwt_required
def me(request):
    conn = None
    cursor = None
    try:
        payload = request.user_payload
        user_id = payload["user_id"]

        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, email, role_id, created_at FROM users WHERE id=%s", (user_id,))
        user = cursor.fetchone()

        if not user:
            return JsonResponse({"error": "User không tồn tại"}, status=404)

        return JsonResponse({"user": user}, status=200)

    except Exception as e:
        import traceback; traceback.print_exc()
        return JsonResponse({"error": str(e)}, status=500)
    finally:
        if cursor: cursor.close()
        if conn: conn.close()
