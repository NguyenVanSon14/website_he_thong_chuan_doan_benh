import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { apiLogin } from '../api/auth';
import { useAuth } from '../context/authcontext';

// Thêm biểu tượng (icon) để giao diện trực quan hơn
// Bạn cần cài đặt thư viện `react-icons`: npm install react-icons
import { FiLogIn, FiMail, FiLock } from 'react-icons/fi';
import { FaUserMd } from 'react-icons/fa'; // Icon bác sĩ/chuyên gia

export default function Login() {
  const navigate = useNavigate();
  const { setAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const { data } = await apiLogin({ email, password });
      // backend trả: { message, token, user: { id, name, email, role_id } }
      setAuth(data.token, data.user);
      
      // Sử dụng navigate thay vì window.location.href để trải nghiệm mượt mà hơn (Single Page Application)
      if (data.user?.role_id === 1) {
        navigate('/admin', { replace: true });   // admin -> dashboard
      } else {
        navigate('/predict', { replace: true }); // user thường
      }
    } catch (e) {
      console.error(e);
      setErr(e?.response?.data?.error || 'Thông tin đăng nhập không chính xác.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      {/* Bọc trong một container với nền nhẹ nhàng để nổi bật form */}
      <div className="flex items-center justify-center min-h-[calc(100vh-200px)] bg-gray-50 px-4">
        <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8 border border-gray-200">
          
          {/* Phần Header của Form */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center bg-blue-100 rounded-full p-4 mb-4">
              <FaUserMd className="text-blue-600 text-4xl" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Chào mừng trở lại!</h1>
            <p className="text-gray-500 mt-2">Đăng nhập vào hệ thống chẩn đoán bệnh</p>
          </div>

          {/* Hiển thị lỗi một cách rõ ràng hơn */}
          {err && (
            <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
              <p className="font-bold">Lỗi đăng nhập</p>
              <p>{err}</p>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-6">
            {/* Input Email với Icon */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <FiMail className="text-gray-400" />
              </span>
              <input
                className="w-full pl-10 pr-3 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition"
                type="email"
                placeholder="Nhập địa chỉ email của bạn"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Input Mật khẩu với Icon */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <FiLock className="text-gray-400" />
              </span>
              <input
                className="w-full pl-10 pr-3 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition"
                type="password"
                placeholder="Nhập mật khẩu"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* Nút Đăng nhập */}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 text-white px-5 py-3 text-base font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed transition-all duration-300"
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Đang xử lý...
                </>
              ) : (
                <>
                  <FiLogIn className="mr-2" />
                  Đăng nhập
                </>
              )}
            </button>

            <div className="text-center text-sm text-gray-600">
              Bạn chưa có tài khoản?{' '}
              <a className="font-medium text-blue-600 hover:text-blue-500 underline" href="/register">
                Đăng ký ngay
              </a>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}