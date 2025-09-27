// src/pages/Home.jsx
import { Link, useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import {
  ShieldCheckIcon,
  SparklesIcon,
  TruckIcon,
  UserGroupIcon,
  PhoneIcon, // <-- THÊM ICON MỚI CHO NÚT LIÊN HỆ
} from "@heroicons/react/24/outline";

// Import ảnh
import DoctorImage from "../assets/images/bac-sy.webp";

export default function Home() {
  const navigate = useNavigate();

  // Kiểm tra đăng nhập từ localStorage
  const token =
    (typeof window !== "undefined" &&
      (localStorage.getItem("token") ||
        localStorage.getItem("access_token") ||
        localStorage.getItem("jwt"))) ||
    "";
  const isAuthed = !!token;

  // Mở widget AI (đã được AIWidget gắn vào window)
  function openAIWidget() {
    try {
      if (
        typeof window !== "undefined" &&
        typeof window.__openAIWidget === "function"
      ) {
        window.__openAIWidget();
      }
    } catch (err) {
      console.error("openAIWidget failed:", err);
    }
  }

  // Bảo vệ đường dẫn /predict
  function goPredict(e) {
    if (!isAuthed) {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      navigate("/login", { state: { from: "/predict" } });
    } else {
      navigate("/predict");
    }
  }

  return (
    <MainLayout>
      {/* HERO */}
      <section className="bg-gradient-to-b from-blue-50 to-white border rounded-2xl p-8 md:p-12 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800">
          Kiểm tra triệu chứng, chăm sóc sức khỏe chủ động
        </h1>
        <p className="text-slate-600 mt-4 max-w-2xl mx-auto text-lg">
          Hệ thống thông minh giúp bạn hiểu rõ triệu chứng và gợi ý các khả năng
          bệnh, hỗ trợ bước đầu trước khi gặp bác sĩ.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          {/* Nút Dự đoán: chặn nếu chưa đăng nhập */}
          <Link
            to="/predict"
            onClick={goPredict}
            className="inline-flex items-center gap-2 bg-blue-600 text-white font-semibold py-3 px-6 rounded-full hover:bg-blue-700 transition"
            title={isAuthed ? "Bắt đầu kiểm tra" : "Đăng nhập để dự đoán"}
          >
            Bắt đầu kiểm tra
            <SparklesIcon className="h-5 w-5 shrink-0" />
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-white text-slate-800 border border-slate-200 font-semibold py-3 px-6 rounded-full hover:bg-slate-50 transition"
          >
            Đăng nhập
          </Link>

          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-slate-800 border border-slate-200 font-semibold py-3 px-6 rounded-full hover:bg-slate-50 transition"
          >
            Tạo tài khoản
          </Link>
        </div>

        {/* Lối tắt nhanh */}
        <div className="mt-5 text-sm text-slate-500">
          <span className="hidden sm:inline">Hoặc: </span>
          <Link to="/history" className="underline hover:text-slate-700">
            Xem lịch sử dự đoán
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mt-16">
        <h2 className="text-3xl font-bold text-center text-slate-800">
          Hệ thống hoạt động như thế nào?
        </h2>
        <p className="text-slate-600 text-center mt-2 max-w-xl mx-auto">
          Chỉ với 3 bước đơn giản, bạn sẽ nhận được gợi ý ban đầu về tình trạng
          sức khỏe.
        </p>

        <div className="grid md:grid-cols-3 gap-6 mt-10">
          {/* 1. Nhập triệu chứng -> bảo vệ /predict */}
          <Link
            to="/predict"
            onClick={goPredict}
            className="bg-white border rounded-2xl p-6 hover:shadow-sm transition"
            title={isAuthed ? "Đi tới Dự đoán" : "Đăng nhập để dự đoán"}
          >
            <div className="bg-blue-100 text-blue-600 rounded-full h-16 w-16 flex items-center justify-center">
              <SparklesIcon className="h-8 w-8 shrink-0" />
            </div>
            <h3 className="font-semibold text-xl mt-4">1. Nhập triệu chứng</h3>
            <p className="text-slate-600 mt-2">
              Chọn các triệu chứng bạn đang gặp phải và gửi yêu cầu.
            </p>
          </Link>

          {/* 2. Phân tích thông minh -> mở trợ lý AI */}
          <div
            className="bg-white border rounded-2xl p-6 hover:shadow-sm transition cursor-pointer group"
            onClick={openAIWidget}
            onKeyDown={(e) =>
              (e.key === "Enter" || e.key === " ") && openAIWidget()
            }
            role="button"
            tabIndex={0}
            title="Mở trợ lý AI"
            aria-label="Mở trợ lý AI"
          >
            <div className="bg-green-100 text-green-600 rounded-full h-16 w-16 flex items-center justify-center group-hover:scale-105 transition">
              <ShieldCheckIcon className="h-8 w-8 shrink-0" />
            </div>
            <h3 className="font-semibold text-xl mt-4">2. Phân tích thông minh</h3>
            <p className="text-slate-600 mt-2">
              Nhấp để mở trợ lý AI và nhận gợi ý dựa trên mô tả triệu chứng.
            </p>
            <span className="mt-3 inline-flex items-center text-emerald-700 font-medium">
              Mở trợ lý AI →
            </span>
          </div>

          <Link
            to="/history"
            className="bg-white border rounded-2xl p-6 hover:shadow-sm transition"
          >
            <div className="bg-purple-100 text-purple-600 rounded-full h-16 w-16 flex items-center justify-center">
              <TruckIcon className="h-8 w-8 shrink-0" />
            </div>
            <h3 className="font-semibold text-xl mt-4">3. Xem kết quả & lịch sử</h3>
            <p className="text-slate-600 mt-2">
              Nhận gợi ý bệnh và theo dõi lại lịch sử các lần dự đoán.
            </p>
          </Link>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mt-16 bg-slate-50 border rounded-2xl p-8 md:p-12">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">
              Tại sao nên chọn chúng tôi?
            </h2>
            <p className="text-slate-600 mt-4 text-lg">
              Xây dựng trên dữ liệu y khoa đáng tin cậy và công nghệ AI.
            </p>
            <ul className="mt-6 space-y-4">
              <li className="flex items-start">
                <ShieldCheckIcon className="h-6 w-6 text-green-500 mr-3 mt-1 shrink-0" />
                <span className="text-slate-700">
                  <span className="font-semibold">Đáng tin cậy:</span> Dữ liệu
                  được xác thực.
                </span>
              </li>
              <li className="flex items-start">
                <SparklesIcon className="h-6 w-6 text-blue-500 mr-3 mt-1 shrink-0" />
                <span className="text-slate-700">
                  <span className="font-semibold">Nhanh & tiện:</span> Có kết quả
                  trong vài phút.
                </span>
              </li>
              <li className="flex items-start">
                <UserGroupIcon className="h-6 w-6 text-purple-500 mr-3 mt-1 shrink-0" />
                <span className="text-slate-700">
                  <span className="font-semibold">Dễ dùng:</span> Giao diện thân
                  thiện cho mọi người.
                </span>
              </li>
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              {/* CTA Dự đoán: cũng bảo vệ */}
              <Link
                to="/predict"
                onClick={goPredict}
                className="inline-flex items-center gap-2 bg-emerald-600 text-white font-semibold py-2.5 px-5 rounded-lg hover:bg-emerald-700 transition"
                title={isAuthed ? "Dự đoán ngay" : "Đăng nhập để dự đoán"}
              >
                Dự đoán ngay
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-white text-slate-800 border border-slate-200 font-semibold py-2.5 px-5 rounded-lg hover:bg-slate-50 transition"
              >
                Đăng nhập
              </Link>
            </div>
          </div>

          <div>
            {/* SỬA Ở ĐÂY: dùng biến, không để trong chuỗi */}
            <img
              src={DoctorImage}
              alt="Bác sĩ đang làm việc với máy tính"
              className="rounded-2xl shadow-lg w-full h-auto object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* ===== PHẦN MỚI ĐƯỢC THÊM VÀO ===== */}
      <section className="mt-16">
        <div className="bg-slate-100 border rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-bold text-slate-800">
            Cần trợ giúp hoặc có câu hỏi?
          </h2>
          <p className="mt-3 max-w-xl mx-auto text-slate-600">
            Đội ngũ của chúng tôi luôn sẵn sàng hỗ trợ. Đừng ngần ngại liên hệ
            để được giải đáp thắc mắc.
          </p>
          <div className="mt-8">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-slate-800 text-white font-semibold py-3 px-6 rounded-full hover:bg-slate-700 transition shadow-lg"
            >
              <PhoneIcon className="h-5 w-5" />
              Tới trang liên hệ
            </Link>
          </div>
        </div>
      </section>
      {/* ===== KẾT THÚC PHẦN THÊM VÀO ===== */}
    </MainLayout>
  );
}
