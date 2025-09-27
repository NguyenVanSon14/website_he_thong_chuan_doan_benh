# backend/du_doan/urls.py
from django.urls import path

from du_doan import views_auth, views_benh, views_trieuchung, views_du_doan
from du_doan import views_history
from du_doan import views_admin as admin
from . import views, views_contact

# Test Gemini (đường test riêng)
from du_doan import views_gemini

# Import views_ai nếu có
try:
    from du_doan import views_ai
except Exception:
    views_ai = None

urlpatterns = [
    # ===== Auth =====
    path("register/", views_auth.register),
    path("login/", views_auth.login),
    path("me/", views_auth.me),
    

    # ===== Catalog =====
    path("benh/", views_benh.danh_sach_benh),
    path("trieuchung/", views_trieuchung.danh_sach_trieuchung),

    # ===== Dự đoán truyền thống (DB) =====
    path("du-doan/", views_du_doan.du_doan_benh),

    # ===== Lịch sử dự đoán =====
    path("predictions/history/", views_history.history),
    path("predictions/export-csv/", views_history.export_csv),

    # ===== Admin =====
    path("admin/users/", admin.list_users),
    path("admin/users/<int:user_id>/delete/", admin.delete_user),
    path("admin/users/<int:user_id>/promote/", admin.promote_user),
    path("admin/dashboard-stats/", admin.get_dashboard_stats),

    # Admin: Diseases
    path("admin/diseases/", admin.admin_list_diseases),
    path("admin/diseases/create/", admin.admin_create_disease),
    path("admin/diseases/<int:disease_id>/", admin.admin_update_disease),
    path("admin/diseases/<int:disease_id>/delete/", admin.admin_delete_disease),

    # Admin: Symptoms
    path("admin/symptoms/", admin.admin_list_symptoms),
    path("admin/symptoms/create/", admin.admin_create_symptom),
    path("admin/symptoms/<int:symptom_id>/", admin.admin_update_symptom),
    path("admin/symptoms/<int:symptom_id>/delete/", admin.admin_delete_symptom),

    # Admin: Mapping
    path("admin/mapping/<int:disease_id>/", admin.admin_get_mapping),
    path("admin/mapping/<int:disease_id>/set/", admin.admin_set_mapping),

    # ===== Test Gemini (pong) =====
    path("test-gemini/", views_gemini.test_gemini),

    # ===== Contact form submission =====   
    path("contact/submit/", views_contact.submit_contact),
    
]

# ====== AI routes (chỉ đăng ký 1 lần, ưu tiên ask_ai nếu có) ======
if views_ai is not None:
    # Chọn hàm khả dụng theo thứ tự ưu tiên: ask_ai -> ask
    ai_ask_view = getattr(views_ai, "ask_ai", None) or getattr(views_ai, "ask", None)
    ai_ping_view = getattr(views_ai, "ai_ping", None) or getattr(views_ai, "ping", None)

    if ai_ask_view is not None:
        urlpatterns += [path("ai/ask/", ai_ask_view, name="ai-ask")]
    # Đăng ký ping nếu có
    if ai_ping_view is not None:
        urlpatterns += [path("ai/ping/", ai_ping_view, name="ai-ping")]
