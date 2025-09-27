import { useEffect, useState, useMemo } from "react";
import { apiAdminListUsers, apiAdminPromote, apiAdminDelete } from "../../api/admin";

// Cài đặt thư viện react-icons nếu bạn chưa có: npm install react-icons
import { FiSearch, FiUserCheck, FiTrash2, FiShield, FiAlertTriangle } from 'react-icons/fi';

// --- COMPONENT CON ---

// Modal xác nhận hành động nguy hiểm (như xóa)
const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm text-center">
        <FiAlertTriangle className="mx-auto text-red-500 text-4xl mb-4"/>
        <h3 className="text-lg font-bold text-gray-800">{title}</h3>
        <p className="mt-2 text-sm text-gray-600">{message}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            Hủy
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
          >
            Xác nhận Xóa
          </button>
        </div>
      </div>
    </div>
  );
};

// Skeleton UI cho bảng khi đang tải
const TableSkeleton = ({ rows = 5 }) => (
  <tbody>
    {[...Array(rows)].map((_, i) => (
      <tr key={i} className="border-t animate-pulse">
        <td className="p-4"><div className="h-4 bg-gray-200 rounded w-10"></div></td>
        <td className="p-4"><div className="h-4 bg-gray-200 rounded w-32"></div></td>
        <td className="p-4"><div className="h-4 bg-gray-200 rounded w-48"></div></td>
        <td className="p-4"><div className="h-6 bg-gray-200 rounded-full w-20"></div></td>
        <td className="p-4 flex gap-2"><div className="h-8 bg-gray-200 rounded w-24"></div></td>
      </tr>
    ))}
  </tbody>
);

// --- COMPONENT CHÍNH ---

export default function AdminUsers() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  
  // State cho modal xác nhận
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const load = () => {
    setLoading(true);
    apiAdminListUsers()
      .then((r) => setRows(r.data.data || r.data || []))
      .catch((e) => setErr(e?.response?.data?.error || "Lỗi tải danh sách"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const promote = async (id) => {
    if (!confirm("Nâng cấp người dùng #" + id + " thành Admin?")) return; // Giữ lại confirm cho hành động ít nguy hiểm hơn
    try { 
      await apiAdminPromote(id); 
      load(); 
    } catch (e) { 
      alert(e?.response?.data?.error || "Lỗi khi nâng cấp quyền"); 
    }
  };

  // Mở modal xác nhận xóa
  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setIsModalOpen(true);
  };
  
  // Thực hiện xóa sau khi xác nhận từ modal
  const confirmDelete = async () => {
    if (!userToDelete) return;
    try { 
      await apiAdminDelete(userToDelete.id); 
      load(); 
    } catch (e) { 
      alert(e?.response?.data?.error || "Lỗi khi xóa người dùng"); 
    } finally {
      setIsModalOpen(false);
      setUserToDelete(null);
    }
  };

  // Lọc người dùng dựa trên thanh tìm kiếm
  const filteredRows = useMemo(() =>
    rows.filter(user =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
    ), [rows, searchTerm]);
  
  // Component để hiển thị Role dưới dạng badge
  const renderRoleBadge = (roleId) => {
    if (roleId === 1) { // Giả sử 1 là Admin
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <FiShield className="mr-1.5" />
          Admin
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
        Người dùng
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Quản lý Người dùng</h1>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <FiSearch className="text-gray-400" />
          </span>
          <input
            type="text"
            placeholder="Tìm kiếm tên hoặc email..."
            className="w-full sm:w-64 pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      {err && <div className="bg-red-100 text-red-700 p-3 rounded-lg">{err}</div>}

      <div className="bg-white border border-gray-200 rounded-2xl shadow-md overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left font-semibold text-gray-600 p-4">ID</th>
              <th className="text-left font-semibold text-gray-600 p-4">Tên</th>
              <th className="text-left font-semibold text-gray-600 p-4">Email</th>
              <th className="text-left font-semibold text-gray-600 p-4">Vai trò</th>
              <th className="text-left font-semibold text-gray-600 p-4">Thao tác</th>
            </tr>
          </thead>
          
          {loading ? <TableSkeleton /> : (
            <tbody>
              {filteredRows.map((u) => (
                <tr key={u.id} className="border-t hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-gray-500">{u.id}</td>
                  <td className="p-4 font-medium text-gray-800">{u.name}</td>
                  <td className="p-4 text-gray-600">{u.email}</td>
                  <td className="p-4">{renderRoleBadge(u.role_id)}</td>
                  <td className="p-4 flex items-center gap-4">
                    <button 
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-600 hover:text-green-800 disabled:opacity-50 disabled:cursor-not-allowed" 
                      onClick={() => promote(u.id)}
                      disabled={u.role_id === 1} // Vô hiệu hóa nếu đã là admin
                      title="Nâng cấp thành Admin"
                    >
                      <FiUserCheck /> Promote
                    </button>
                    <button 
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-800" 
                      onClick={() => handleDeleteClick(u)}
                      title="Xóa người dùng"
                    >
                      <FiTrash2 /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && !filteredRows.length && (
                <tr><td className="p-6 text-center text-gray-500" colSpan={5}>Không tìm thấy người dùng nào.</td></tr>
              )}
            </tbody>
          )}
        </table>
      </div>
      
      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={confirmDelete}
        title="Xác nhận Xóa Người dùng"
        message={`Bạn có chắc chắn muốn xóa người dùng "${userToDelete?.name}"? Hành động này không thể hoàn tác.`}
      />
    </div>
  );
}