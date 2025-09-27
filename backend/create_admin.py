# backend/create_admin.py
# Script tạo tài khoản Admin: chèn vào bảng users (đã băm mật khẩu)
# và (tuỳ chọn) chèn vào bảng admins nếu bạn dùng bảng này.

import os
import django
from pathlib import Path

# --- 1) Khởi tạo môi trường Django để dùng lại utils/hash_password ---
BASE_DIR = Path(__file__).resolve().parent  # thư mục backend/
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()

# --- 2) Import hàm băm và kết nối DB từ dự án ---
from du_doan.utils import hash_password  # dùng make_password của Django
from du_doan.db import get_connection    # PyMySQL, đọc từ db.py của bạn

# --- 3) THÔNG TIN ADMIN MUỐN TẠO (sửa lại nếu cần) ---
NAME = "Admin"
EMAIL = "vanson@gmail.com"
RAW_PASSWORD = "admin123"   # mật khẩu thuần, script sẽ băm trước khi lưu
ROLE_ID = 1                 # 1 = Admin theo DB của bạn
ADD_TO_ADMINS = True        # nếu có bảng admins thì để True

def main():
    hpw = hash_password(RAW_PASSWORD)  # băm mật khẩu theo chuẩn dự án
    conn = cur = None
    try:
        conn = get_connection()
        cur = conn.cursor()

        # Kiểm tra email đã tồn tại chưa
        cur.execute("SELECT id FROM users WHERE email=%s", (EMAIL,))
        row = cur.fetchone()
        if row:
            print(f"⚠️  Email đã tồn tại (id={row['id']}). Cập nhật role_id=1 và mật khẩu mới...")
            cur.execute("UPDATE users SET role_id=%s, password=%s WHERE id=%s", (ROLE_ID, hpw, row["id"]))
            user_id = row["id"]
        else:
            # Chèn user mới
            cur.execute(
                "INSERT INTO users (name, email, password, role_id) VALUES (%s,%s,%s,%s)",
                (NAME, EMAIL, hpw, ROLE_ID)
            )
            user_id = cur.lastrowid

        # Nếu có bảng admins thì chèn/bổ sung
        if ADD_TO_ADMINS:
            try:
                cur.execute("SELECT id FROM admins WHERE user_id=%s", (user_id,))
                if not cur.fetchone():
                    cur.execute("INSERT INTO admins (user_id, permissions) VALUES (%s, %s)", (user_id, "full"))
            except Exception:
                # Nếu không có bảng admins thì bỏ qua
                pass

        conn.commit()
        print(f"✅ Tạo/Cập nhật admin thành công! user_id={user_id}")
        print(f"   Đăng nhập bằng: email={EMAIL} | password={RAW_PASSWORD}")
    except Exception as e:
        print("❌ Lỗi:", e)
        if conn:
            conn.rollback()
    finally:
        try:
            if cur: cur.close()
        finally:
            if conn: conn.close()

if __name__ == "__main__":
    main()
