import pymysql

def get_connection():
    return pymysql.connect(
        host="localhost",
        user="vanson", 
        password="123456",
        database="hethongdudoanbenh",
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor
    )
if __name__ == "__main__":
    try:
        conn = get_connection()
        print("✅ Kết nối MySQL thành công!")
        conn.close()
    except Exception as e:
        print("❌ Lỗi kết nối MySQL:", e)