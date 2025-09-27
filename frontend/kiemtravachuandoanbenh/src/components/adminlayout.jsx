import { Outlet, NavLink } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="min-h-screen grid grid-cols-12">
      <aside className="col-span-3 md:col-span-2 bg-white border-r">
        <div className="p-4 font-semibold">Admin</div>
        <nav className="px-2 space-y-1 text-sm">
          <NavLink to="/admin/dashboard" className="block px-3 py-2 rounded hover:bg-slate-100">Tổng quan</NavLink>
          <NavLink to="/admin/users" className="block px-3 py-2 rounded hover:bg-slate-100">Người dùng</NavLink>
          <NavLink to="/admin/diseases" className="block px-3 py-2 rounded hover:bg-slate-100">Bệnh</NavLink>
          <NavLink to="/admin/symptoms" className="block px-3 py-2 rounded hover:bg-slate-100">Triệu chứng</NavLink>
          <NavLink to="/admin/mapping" className="block px-3 py-2 rounded hover:bg-slate-100">Gán triệu chứng</NavLink>
        </nav>
      </aside>
      <main className="col-span-9 md:col-span-10 p-6">
        <Outlet /> {/* Bắt buộc để render trang con */}
      </main>
    </div>
  );
}
