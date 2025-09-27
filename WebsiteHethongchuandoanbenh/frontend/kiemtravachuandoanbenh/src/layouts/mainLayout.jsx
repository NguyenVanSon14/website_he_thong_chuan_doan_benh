// src/layouts/MainLayout.jsx
import { useState, useEffect, useRef } from 'react';
import { useLocation, NavLink, useNavigate } from "react-router-dom";
import AIWidget from "../components/AIWidget.jsx";
import { useAuth } from "../context/AuthContext"; // <-- Import useAuth for authentication context 

// Icons
import { FiHeart, FiMenu, FiX, FiLogOut, FiChevronDown, FiMapPin, FiPhone, FiMail } from 'react-icons/fi'; // <-- THÊM CÁC ICON CHO FOOTER
import { FaFacebookF, FaYoutube, FaTwitter } from 'react-icons/fa'; // <-- THÊM CÁC ICON CHO FOOTER

export default function MainLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  const isAdminArea = location.pathname.startsWith("/admin");
  const isAdmin = user?.role_id === 1;

  // Dữ liệu cho footer, bạn có thể thay đổi ở đây
  const quickLinks = [
    { name: 'Trang chủ', path: '/' },
    { name: 'Giới thiệu', path: '/about' },
    { name: 'Dịch vụ', path: '/services' },
    { name: 'Liên hệ', path: '/contact' },
  ];

  const services = [
    { name: 'Khám sức khỏe tổng quát', path: '/services/general-checkup' },
    { name: 'Tầm soát ung thư', path: '/services/cancer-screening' },
    { name: 'Tư vấn dinh dưỡng', path: '/services/nutrition-consulting' },
    { name: 'Chẩn đoán hình ảnh', path: '/services/imaging' },
  ];

  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [userMenuRef]);

  const handlePredictClick = (e) => {
    if (!user) {
      e.preventDefault();
      navigate("/login", { state: { from: "/predict" } });
    }
  };

  const CustomNavLink = ({ to, children, onClick = () => {} }) => (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
          isActive
            ? 'text-white bg-emerald-500'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`
      }
    >
      {children}
    </NavLink>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* ================= HEADER ================= */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo và Tên hệ thống */}
            <NavLink to="/" className="flex-shrink-0 flex items-center gap-2">
              <FiHeart className="h-8 w-8 text-emerald-500" />
              <span className="text-xl font-bold text-slate-800 hidden sm:inline">Chẩn Đoán AI</span>
            </NavLink>

            {/* Menu chính cho màn hình lớn */}
            <nav className="hidden md:flex items-center space-x-2">
              <CustomNavLink to="/">Trang chủ</CustomNavLink>
              <CustomNavLink to="/predict" onClick={handlePredictClick}>Chẩn đoán</CustomNavLink>
              {user && <CustomNavLink to="/history">Lịch sử</CustomNavLink>}
              {isAdmin && <CustomNavLink to="/admin">Admin</CustomNavLink>}
            </nav>

            {/* Các nút hành động hoặc User Menu */}
            <div className="flex items-center gap-4">
              {user ? (
                // User Menu Dropdown
                <div className="relative" ref={userMenuRef}>
                  <button onClick={() => setUserMenuOpen(!isUserMenuOpen)} className="flex items-center gap-2">
                    <div className="w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                      {user.name ? user.name.charAt(0).toUpperCase() : '?'}
                    </div>
                    <span className="hidden sm:inline text-sm text-slate-700 font-semibold">{user.name}</span>
                    <FiChevronDown size={16} className={`transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl py-2 z-20">
                      <NavLink to="/me" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Hồ sơ</NavLink>
                      <div className="border-t my-1"></div>
                      <button onClick={logout} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50">
                        <FiLogOut /> Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                // Auth Buttons
                <div className="hidden md:flex items-center gap-2">
                  <NavLink to="/login" className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors">Đăng nhập</NavLink>
                  <NavLink to="/register" className="px-4 py-2 text-sm font-medium text-white bg-emerald-500 rounded-lg hover:bg-emerald-600 transition-colors shadow">Đăng ký</NavLink>
                </div>
              )}
              {/* Nút Hamburger cho màn hình nhỏ */}
              <div className="md:hidden">
                <button onClick={() => setMobileMenuOpen(!isMobileMenuOpen)} className="p-2 rounded-md text-slate-600 hover:bg-slate-100">
                  {isMobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Menu cho màn hình nhỏ */}
        {isMobileMenuOpen && (
          <div className="md:hidden px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t">
            <CustomNavLink to="/" onClick={() => setMobileMenuOpen(false)}>Trang chủ</CustomNavLink>
            <CustomNavLink to="/predict" onClick={(e) => { handlePredictClick(e); setMobileMenuOpen(false); }}>Chẩn đoán</CustomNavLink>
            {user && <CustomNavLink to="/history" onClick={() => setMobileMenuOpen(false)}>Lịch sử</CustomNavLink>}
            {isAdmin && <CustomNavLink to="/admin" onClick={() => setMobileMenuOpen(false)}>Admin</CustomNavLink>}
            <div className="border-t my-2 pt-2">
              {!user && (
                <div className="flex items-center gap-2 mt-2">
                  <NavLink to="/login" className="flex-1 text-center px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg">Đăng nhập</NavLink>
                  <NavLink to="/register" className="flex-1 text-center px-4 py-2 text-sm font-medium text-white bg-emerald-500 rounded-lg">Đăng ký</NavLink>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>

      {/* ================= FOOTER (ĐÃ NÂNG CẤP) ================= */}
      <footer className="bg-slate-900 text-slate-300">
        <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            
            {/* Cột 1: Thông tin chung và liên hệ */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white">Chẩn Đoán AI</h2>
              <p className="text-sm text-slate-400">
                Luôn đặt sức khỏe của bạn lên hàng đầu với đội ngũ chuyên gia tận tâm và công nghệ hiện đại.
              </p>
              <div className="space-y-2 text-sm">
                <p className="flex items-start">
                  <FiMapPin className="w-4 h-4 mr-3 mt-1 flex-shrink-0 text-emerald-400" />
                  <span>123 Đường Sức Khỏe, Phường An Lành, Quận 1, TP. Hồ Chí Minh</span>
                </p>
                <p className="flex items-center">
                  <FiPhone className="w-4 h-4 mr-3 flex-shrink-0 text-emerald-400" />
                  <a href="tel:0987654321" className="hover:text-white transition-colors">(+84) 987 654 321</a>
                </p>
                <p className="flex items-center">
                  <FiMail className="w-4 h-4 mr-3 flex-shrink-0 text-emerald-400" />
                  <a href="mailto:contact@chandoanai.com" className="hover:text-white transition-colors">benguyenvanson@gmail.com</a>
                </p>
              </div>
            </div>

            {/* Cột 2: Liên kết nhanh */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Liên kết nhanh</h3>
              <ul className="space-y-2">
                {quickLinks.map((link) => (
                  <li key={link.name}>
                    <NavLink to={link.path} className="hover:text-emerald-400 transition-colors">{link.name}</NavLink>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cột 3: Dịch vụ */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Dịch vụ chính</h3>
              <ul className="space-y-2">
                {services.map((service) => (
                  <li key={service.name}>
                    <NavLink to={service.path} className="hover:text-emerald-400 transition-colors">{service.name}</NavLink>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cột 4: Mạng xã hội */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Theo dõi chúng tôi</h3>
              <p className="text-sm text-slate-400 mb-4">
                Kết nối để nhận những thông tin sức khỏe hữu ích nhất.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-slate-400 hover:text-blue-500 transition-colors">
                  <span className="sr-only">Facebook</span>
                  <FaFacebookF size={20} />
                </a>
                <a href="#" className="text-slate-400 hover:text-red-500 transition-colors">
                  <span className="sr-only">YouTube</span>
                  <FaYoutube size={20} />
                </a>
                <a href="#" className="text-slate-400 hover:text-sky-400 transition-colors">
                  <span className="sr-only">Twitter</span>
                  <FaTwitter size={20} />
                </a>
              </div>
            </div>
          </div>

          {/* Dòng copyright ở cuối */}
          <div className="mt-12 border-t border-slate-800 pt-8 text-center text-sm text-slate-400">
            <p>© {new Date().getFullYear()} — Đồ án chuyên ngành. Bảo lưu mọi quyền.</p>
          </div>
        </div>
      </footer>

      {/* AI Widget */}
      <AIWidget hidden={isAdminArea} />
    </div>
  );
}