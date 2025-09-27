import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/authcontext';
import { Navigate, NavLink, Outlet } from 'react-router-dom';

// Import thêm các icons cần thiết
import { 
  FiMenu, FiX, FiLogOut, FiHome, FiUsers, FiBarChart2, 
  FiClipboard, FiGitMerge, FiChevronDown, FiSearch, FiBell 
} from 'react-icons/fi';
import { FaStethoscope } from 'react-icons/fa';


// ===================================================================
// COMPONENT LINK TRONG SIDEBAR (TÁI SỬ DỤNG)
// ===================================================================
const SidebarLink = ({ to, icon, text, isSidebarOpen }) => {
  const NavIcon = icon;
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `flex items-center p-3 my-1 rounded-lg transition-colors duration-200 ${
          isActive
            ? 'bg-emerald-500 text-white shadow-lg'
            : 'text-slate-300 hover:bg-slate-700 hover:text-white'
        }`
      }
    >
      <NavIcon size={20} />
      <span
        className={`ml-4 transition-opacity duration-200 ${
          isSidebarOpen ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {text}
      </span>
    </NavLink>
  );
};


// ===================================================================
// COMPONENT SIDEBAR
// ===================================================================
const Sidebar = ({ isSidebarOpen }) => (
  <aside
    className={`bg-slate-900 text-slate-100 flex-shrink-0 transition-all duration-300 ease-in-out ${
      isSidebarOpen ? 'w-64' : 'w-20'
    }`}
  >
    <div className="flex items-center justify-center h-16 border-b border-slate-700">
      <FiBarChart2 size={28} className="text-emerald-400" />
      <h1 className={`text-xl font-bold ml-2 transition-opacity duration-200 ${isSidebarOpen ? 'opacity-100' : 'opacity-0'}`}>
        Admin
      </h1>
    </div>
    <nav className="p-4 space-y-2">
      <SidebarLink to="/admin" icon={FiHome} text="Dashboard" isSidebarOpen={isSidebarOpen} />
      <SidebarLink to="/admin/users" icon={FiUsers} text="Users" isSidebarOpen={isSidebarOpen} />
      <SidebarLink to="/admin/diseases" icon={FaStethoscope} text="Diseases" isSidebarOpen={isSidebarOpen} />
      <SidebarLink to="/admin/symptoms" icon={FiClipboard} text="Symptoms" isSidebarOpen={isSidebarOpen} />
      <SidebarLink to="/admin/mapping" icon={FiGitMerge} text="Mapping" isSidebarOpen={isSidebarOpen} />
    </nav>
  </aside>
);


// ===================================================================
// COMPONENT HEADER
// ===================================================================
function AdminHeader({ toggleSidebar }) {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Xử lý click ra ngoài để đóng dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);
  
  if (!user) return null;

  // Lấy chữ cái đầu của tên để làm avatar
  const userInitial = user.name ? user.name.charAt(0).toUpperCase() : '?';

  return (
    <header className="bg-white border-b border-slate-200 p-4 flex justify-between items-center sticky top-0 z-10">
      {/* Left side: Toggle button and Search */}
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="text-slate-600 hover:text-emerald-500">
          <FiMenu size={24} />
        </button>
        <div className="relative hidden md:block">
            <FiSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"/>
            <input type="text" placeholder="Tìm kiếm..." className="pl-10 pr-4 py-2 w-64 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"/>
        </div>
      </div>
      
      {/* Right side: Notifications and User Menu */}
      <div className="flex items-center gap-6">
        <button className="text-slate-500 hover:text-emerald-500 relative">
            <FiBell size={22}/>
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">3</span>
        </button>
        <div className="relative" ref={dropdownRef}>
          <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center gap-2">
            <div className="w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
              {userInitial}
            </div>
            <span className="hidden sm:inline text-sm text-slate-700 font-semibold">{user.name}</span>
            <FiChevronDown size={16} className={`transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl py-2 z-20">
              <a href="#profile" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Hồ sơ</a>
              <a href="#settings" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Cài đặt</a>
              <div className="border-t my-1"></div>
              <button
                onClick={logout}
                className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
              >
                <FiLogOut />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}


// ===================================================================
// COMPONENT LAYOUT CHÍNH
// ===================================================================
export default function AdminLayout() {
  const { user } = useAuth();
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role_id !== 1) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar isSidebarOpen={isSidebarOpen} />
      
      <div className="flex-1 flex flex-col">
        <AdminHeader toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}