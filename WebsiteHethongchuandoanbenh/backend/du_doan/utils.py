from typing import Optional, Callable, Any, Dict
import datetime
import hashlib
import jwt
from django.conf import settings
from django.http import JsonResponse
from django.core.mail import send_mail
from functools import wraps


# ===== JWT config =====
JWT_SECRET: str = getattr(settings, "SECRET_KEY", "mysecretkey")
JWT_ALGORITHM: str = "HS256"
JWT_EXP_DELTA_SECONDS: int = 3600

# ===== Password hashing =====
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

# ===== JWT helpers =====
def generate_jwt(user_id: int, email: str, role_id: int) -> str:
    payload = {
        "user_id": int(user_id),
        "email": email,
        "role_id": int(role_id),
        "exp": datetime.datetime.utcnow() + datetime.timedelta(seconds=JWT_EXP_DELTA_SECONDS),
        "iat": datetime.datetime.utcnow(),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_jwt(token: str) -> Optional[Dict[str, Any]]:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

# ===== NEW: Cho phép thiếu token (không trả 401) =====
def jwt_optional(view_func: Callable) -> Callable:
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        auth_header = request.headers.get("Authorization") or request.META.get("HTTP_AUTHORIZATION", "")
        # user ẩn danh mặc định
        request.user_payload = {"user_id": 0, "role_id": 0, "email": ""}

        if isinstance(auth_header, str) and auth_header.startswith("Bearer "):
            token = auth_header.split(" ", 1)[1].strip()
            payload = verify_jwt(token)
            if payload:
                request.user_payload = {
                    "user_id": int(payload.get("user_id", 0) or 0),
                    "role_id": int(payload.get("role_id", 0) or 0),
                    "email": payload.get("email", "") or "",
                }
        # Không có token hoặc token sai -> vẫn cho qua
        return view_func(request, *args, **kwargs)
    return wrapper

# ===== BẮT BUỘC có token =====
def jwt_required(view_func: Callable) -> Callable:
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        auth_header = request.headers.get("Authorization") or request.META.get("HTTP_AUTHORIZATION", "")
        if not auth_header or not auth_header.startswith("Bearer "):
            return JsonResponse({"error": "Thiếu token"}, status=401)
        token = auth_header.split(" ", 1)[1].strip()
        payload = verify_jwt(token)
        if payload is None:
            return JsonResponse({"error": "Token không hợp lệ hoặc hết hạn"}, status=401)
        request.user_payload = {
            "user_id": int(payload.get("user_id", 0)),
            "role_id": int(payload.get("role_id", 0)),
            "email": payload.get("email", ""),
        }
        return view_func(request, *args, **kwargs)
    return wrapper

# ===== Quyền admin (giữ nguyên) =====
def admin_required(view_func: Callable) -> Callable:
    @jwt_required
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        payload: Dict[str, Any] = getattr(request, "user_payload", {})
        role_id = int(payload.get("role_id", 0))
        if role_id != 1:
            return JsonResponse({"error": "Bạn không có quyền Admin"}, status=403)
        return view_func(request, *args, **kwargs)
    return wrapper

# ===== Email (giữ nguyên) =====
def send_welcome_email(email: str, name: str) -> None:
    subject = "Chào mừng đến với hệ thống chuẩn đoán bệnh"
    message = (
        f"Xin chào {name},\n\n"
        f"Bạn đã đăng ký thành công tài khoản.\n"
        f"Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi!"
    )
    from_email = settings.EMAIL_HOST_USER
    send_mail(subject, message, from_email, [email], fail_silently=False)
