import { useAuth } from '../context/authcontext';
import { Navigate, NavLink, Outlet } from 'react-router-dom';
// THÊM MỚI: Import các icon cần thiết từ thư viện react-icons
import { FiGrid, FiUsers, FiHeart, FiActivity, FiMap, FiLogOut } from 'react-icons/fi';

// ===================================================================
// COMPONENT SIDEBAR: Tách riêng để code sạch sẽ và dễ quản lý
// ===================================================================
function Sidebar() {
  const { logout } = useAuth();

  // Định nghĩa class chung để tái sử dụng và dễ dàng thay đổi
  const navLinkClasses = ({ isActive }) =>
    `flex items-center w-full p-3 rounded-lg text-slate-300 transition-colors duration-200 hover:bg-slate-800 hover:text-white ${
      isActive ? 'bg-slate-700 text-white' : ''
    }`;

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col flex-shrink-0">
      {/* Phần Header của Sidebar */}
      <div className="p-4 border-b border-slate-700">
        <h1 className="text-xl font-bold text-center">Admin Panel</h1>
      </div>

      {/* Phần Menu chính */}
      <nav className="flex-1 p-4 space-y-2">
        <NavLink to="/admin" end className={navLinkClasses}>
          <FiGrid className="mr-3" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/admin/users" className={navLinkClasses}>
          <FiUsers className="mr-3" />
          <span>Users</span>
        </NavLink>
        <NavLink to="/admin/diseases" className={navLinkClasses}>
          <FiHeart className="mr-3" />
          <span>Diseases</span>
        </NavLink>
        <NavLink to="/admin/symptoms" className={navLinkClasses}>
          <FiActivity className="mr-3" />
          <span>Symptoms</span>
        </NavLink>
        <NavLink to="/admin/mapping" className={navLinkClasses}>
          <FiMap className="mr-3" />
          <span>Mapping</span>
        </NavLink>
      </nav>

      {/* Phần Footer của Sidebar */}
      <div className="p-4 border-t border-slate-700">
        <button
          onClick={logout}
          className="flex items-center w-full p-3 rounded-lg text-slate-300 transition-colors duration-200 hover:bg-rose-600 hover:text-white"
        >
          <FiLogOut className="mr-3" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
}

// ===================================================================
// COMPONENT HEADER CHO NỘI DUNG CHÍNH
// ===================================================================
function AdminHeader() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <header className="bg-white sticky top-0 z-10 shadow-sm p-4">
      <div className="flex justify-end items-center">
        <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">
                Xin chào, <span className="font-semibold text-slate-900">{user.name}</span>
            </span>
             <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600">
                {user.name.charAt(0).toUpperCase()}
            </div>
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
  
  if (!user) return <Navigate to="/login" replace />;
  if (user.role_id !== 1) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen flex bg-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <AdminHeader />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
  
}

