import { useState } from "react";

// Import các icon từ thư viện react-icons
import { FiUser, FiMail, FiPhone, FiMessageSquare, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { FaRegCalendarCheck } from "react-icons/fa";


export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    message: "",
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setIsLoading(true);
    setStatus({ type: "", message: "" }); // Reset status

    try {
      // Giả lập thời gian chờ của API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // const res = await axios.post("/api/contact/submit/", form);
      // setStatus({ type: "success", message: res.data.msg || "Gửi yêu cầu thành công! Chúng tôi sẽ liên hệ lại với bạn sớm nhất." });
      
      // Dòng code mẫu khi không có API thật
      setStatus({ type: "success", message: "Gửi yêu cầu thành công! Chúng tôi sẽ liên hệ lại với bạn sớm nhất." });

      setForm({ name: "", email: "", phone: "", service: "", message: "" });
    } catch {
      setStatus({ type: "error", message: "Lỗi gửi yêu cầu, vui lòng thử lại sau." });
    } finally {
      setIsLoading(false);
    }
  }

  // Hàm render thông báo
  const renderStatusMessage = () => {
    if (!status.message) return null;

    const isSuccess = status.type === "success";
    const icon = isSuccess ? <FiCheckCircle className="mr-2" /> : <FiAlertCircle className="mr-2" />;
    const textColor = isSuccess ? "text-green-700" : "text-red-700";
    const bgColor = isSuccess ? "bg-green-100" : "bg-red-100";
    const borderColor = isSuccess ? "border-green-400" : "border-red-400";

    return (
      <div className={`flex items-center p-3 mt-4 text-sm rounded-md border ${textColor} ${bgColor} ${borderColor}`}>
        {icon}
        {status.message}
      </div>
    );
  };

  return (
    <div className="bg-gray-50 min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Đặt Lịch Tư Vấn</h1>
          <p className="text-gray-500 mt-2">
            Vui lòng điền thông tin bên dưới, đội ngũ chuyên gia của chúng tôi sẽ liên hệ lại với bạn.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Họ và tên */}
            <div className="relative">
              <FiUser className="absolute top-1/2 -translate-y-1/2 left-3 text-gray-400" />
              <input
                type="text"
                placeholder="Họ và tên"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border-gray-300 rounded-lg shadow-sm pl-10 p-3 focus:border-blue-500 focus:ring-blue-500 transition"
                required
              />
            </div>

            {/* Số điện thoại */}
            <div className="relative">
              <FiPhone className="absolute top-1/2 -translate-y-1/2 left-3 text-gray-400" />
              <input
                type="tel"
                placeholder="Số điện thoại"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full border-gray-300 rounded-lg shadow-sm pl-10 p-3 focus:border-blue-500 focus:ring-blue-500 transition"
                required
              />
            </div>
          </div>
          
          {/* Email */}
          <div className="relative">
            <FiMail className="absolute top-1/2 -translate-y-1/2 left-3 text-gray-400" />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border-gray-300 rounded-lg shadow-sm pl-10 p-3 focus:border-blue-500 focus:ring-blue-500 transition"
              required
            />
          </div>

          {/* Dịch vụ quan tâm */}
          <div className="relative">
            <FaRegCalendarCheck className="absolute top-1/2 -translate-y-1/2 left-3 text-gray-400" />
            <select
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              className="w-full border-gray-300 rounded-lg shadow-sm pl-10 p-3 appearance-none focus:border-blue-500 focus:ring-blue-500 transition"
              required
            >
              <option value="" disabled>-- Chọn dịch vụ quan tâm --</option>
              <option value="kham_tong_quat">Khám sức khỏe tổng quát</option>
              <option value="tam_soat_ung_thu">Tầm soát ung thư</option>
              <option value="tu_van_dinh_duong">Tư vấn dinh dưỡng</option>
              <option value="chan_doan_hinh_anh">Chẩn đoán hình ảnh (X-quang, MRI)</option>
              <option value="khac">Tư vấn khác</option>
            </select>
          </div>

          {/* Nội dung */}
          <div className="relative">
            <FiMessageSquare className="absolute top-5 left-3 text-gray-400" />
            <textarea
              placeholder="Nội dung cần tư vấn (ví dụ: triệu chứng, tiền sử bệnh án...)"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full border-gray-300 rounded-lg shadow-sm pl-10 p-3 h-32 resize-none focus:border-blue-500 focus:ring-blue-500 transition"
              required
            />
          </div>

          {/* Button gửi */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full flex justify-center items-center bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold text-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 ${isLoading ? 'cursor-not-allowed bg-blue-400' : ''}`}
            >
              {isLoading ? (
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                'Gửi Yêu Cầu Tư Vấn'
              )}
            </button>
          </div>
        </form>

        {/* Thông báo */}
        {renderStatusMessage()}
        
        {/* Lưu ý bảo mật */}
        <p className="mt-6 text-xs text-gray-500 text-center">
          Lưu ý: Vui lòng không chia sẻ thông tin y tế nhạy cảm hoặc thông tin cá nhân chi tiết trong nội dung tin nhắn. Chúng tôi sẽ liên hệ với bạn qua các kênh bảo mật hơn.
        </p>
      </div>
    </div>
  );
}