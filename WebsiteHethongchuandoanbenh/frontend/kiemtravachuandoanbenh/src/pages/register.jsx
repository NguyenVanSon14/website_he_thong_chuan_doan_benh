import { useState, useEffect } from 'react'; // Thêm useEffect
import { useNavigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { apiRegister } from '../api/auth';
// Bỏ đi apiLogin và useAuth vì không cần tự động đăng nhập ở đây
// import { useAuth } from '../context/authcontext.jsx';

import { FiUser, FiMail, FiLock, FiCheckCircle } from 'react-icons/fi';
import { FaUserPlus } from 'react-icons/fa';

export default function Register() {
  const navigate = useNavigate();
  // Bỏ setAuth vì không dùng nữa
  // const { setAuth } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  
  // -- THAY ĐỔI 1: Thêm state để quản lý trạng thái đăng ký thành công --
  const [isSuccess, setIsSuccess] = useState(false);

  // -- THAY ĐỔI 2: Sử dụng useEffect để tự động chuyển trang sau khi thành công --
  useEffect(() => {
    // Nếu isSuccess là true, thì bắt đầu đếm ngược
    if (isSuccess) {
      const timer = setTimeout(() => {
        // Sau 3 giây, chuyển hướng đến trang đăng nhập
        navigate('/login', { replace: true });
      }, 3000); // 3000ms = 3 giây

      // Cleanup function: Xóa timer nếu component bị unmount trước khi hết giờ
      return () => clearTimeout(timer);
    }
  }, [isSuccess, navigate]); // Effect này sẽ chạy lại khi isSuccess hoặc navigate thay đổi

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);

    if (password.length < 6) {
      setErr("Mật khẩu phải có ít nhất 6 ký tự.");
      setLoading(false);
      return;
    }

    try {
      // -- THAY ĐỔI 3: Chỉ gọi apiRegister, bỏ phần tự động login --
      await apiRegister({ name, email, password });
      
      // Đăng ký thành công, cập nhật state isSuccess
      setIsSuccess(true);

    } catch (e) {
      console.error(e);
      setErr(e?.response?.data?.message || e?.response?.data?.error || 'Đăng ký không thành công. Email có thể đã tồn tại.');
    } finally {
      setLoading(false);
    }
  };

  // -- THAY ĐỔI 4: Hiển thị giao diện thành công nếu isSuccess là true --
  if (isSuccess) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)] bg-gray-50 px-4">
          <div className="w-full max-w-md text-center bg-white shadow-xl rounded-2xl p-8 border border-gray-200">
            <div className="inline-flex items-center justify-center bg-green-100 rounded-full p-4 mb-4">
              <FiCheckCircle className="text-green-600 text-5xl" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Đăng ký thành công!</h1>
            <p className="text-gray-500 mt-2">
              Tài khoản của bạn đã được tạo.
            </p>
            <p className="text-gray-500 mt-4">
              Đang tự động chuyển bạn đến trang đăng nhập...
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Giao diện form đăng ký (giữ nguyên)
  return (
    <MainLayout>
      <div className="flex items-center justify-center min-h-[calc(100vh-200px)] bg-gray-50 px-4">
        <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8 border border-gray-200">
          
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center bg-blue-100 rounded-full p-4 mb-4">
              <FaUserPlus className="text-blue-600 text-4xl" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Tạo tài khoản mới</h1>
            <p className="text-gray-500 mt-2">Bắt đầu hành trình chăm sóc sức khỏe của bạn</p>
          </div>

          {err && (
            <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
              <p className="font-bold">Đã xảy ra lỗi</p>
              <p>{err}</p>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-6">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3"><FiUser className="text-gray-400" /></span>
              <input className="w-full pl-10 pr-3 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition" type="text" placeholder="Nhập họ và tên" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3"><FiMail className="text-gray-400" /></span>
              <input className="w-full pl-10 pr-3 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition" type="email" placeholder="Nhập địa chỉ email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3"><FiLock className="text-gray-400" /></span>
              <input className="w-full pl-10 pr-3 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition" type="password" placeholder="Tạo mật khẩu (ít nhất 6 ký tự)" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>

            <button type="submit" className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 text-white px-5 py-3 text-base font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed transition-all duration-300" disabled={loading}>
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Đang tạo tài khoản...
                </>
              ) : (
                <>
                  <FiCheckCircle className="mr-2" />
                  Tạo tài khoản
                </>
              )}
            </button>

            <div className="text-center text-sm text-gray-600">
              Đã có tài khoản?{' '}
              <a className="font-medium text-blue-600 hover:text-blue-500 underline" href="/login">
                Đăng nhập ngay
              </a>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}