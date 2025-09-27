import { useEffect, useState, useMemo } from 'react';
import { apiAdminListSymptoms, apiCreateSymptom, apiUpdateSymptom, apiDeleteSymptom } from '../../api/admin';
import { toList } from '../../utils/toList';

// Icons
import { FiPlus, FiSearch, FiEdit3, FiTrash2, FiAlertTriangle } from 'react-icons/fi';

// --- CÁC COMPONENT CON ---

// Modal để Thêm hoặc Sửa Triệu chứng
const AddEditSymptomModal = ({ isOpen, onClose, onSave, symptom }) => {
  const [name, setName] = useState('');

  useEffect(() => {
    setName(symptom?.name || '');
  }, [symptom, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Vui lòng nhập tên triệu chứng.');
      return;
    }
    onSave({ id: symptom?.id, name });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
        <h3 className="text-lg font-bold text-gray-800">
          {symptom ? 'Chỉnh sửa triệu chứng' : 'Thêm triệu chứng mới'}
        </h3>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Tên triệu chứng</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              required
              autoFocus
            />
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
              Hủy
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Modal Xác nhận Xóa
const ConfirmationModal = ({ isOpen, onClose, onConfirm, item }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm text-center">
        <FiAlertTriangle className="mx-auto text-red-500 text-4xl mb-4"/>
        <h3 className="text-lg font-bold text-gray-800">Xác nhận Xóa</h3>
        <p className="mt-2 text-sm text-gray-600">
          Bạn có chắc chắn muốn xóa triệu chứng "{item?.name}" không?
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
            Hủy
          </button>
          <button onClick={onConfirm} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
};

// Skeleton UI cho Bảng
const TableSkeleton = ({ rows = 5 }) => (
  <tbody>
    {[...Array(rows)].map((_, i) => (
      <tr key={i} className="border-t animate-pulse">
        <td className="p-4"><div className="h-4 bg-gray-200 rounded w-10"></div></td>
        <td className="p-4"><div className="h-4 bg-gray-200 rounded w-48"></div></td>
        <td className="p-4 flex gap-3"><div className="h-6 bg-gray-200 rounded w-16"></div></td>
      </tr>
    ))}
  </tbody>
);

// --- COMPONENT CHÍNH ---

export default function AdminSymptoms() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [isAddEditModalOpen, setAddEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);

  const load = () => {
    setLoading(true);
    apiAdminListSymptoms()
      .then((res) => setItems(toList(res)))
      .catch((e) => setErr(e?.response?.data?.error || "Lỗi tải danh sách"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  
  const handleAdd = () => {
    setCurrentItem(null);
    setAddEditModalOpen(true);
  };
  
  const handleEdit = (item) => {
    setCurrentItem(item);
    setAddEditModalOpen(true);
  };

  const handleDelete = (item) => {
    setCurrentItem(item);
    setDeleteModalOpen(true);
  };
  
  const handleSave = async (data) => {
    try {
      if (currentItem) { // Chế độ sửa
        await apiUpdateSymptom(currentItem.id, data);
      } else { // Chế độ thêm
        await apiCreateSymptom(data);
      }
      setAddEditModalOpen(false);
      load();
    } catch (e) {
      alert(e?.response?.data?.error || "Lỗi khi lưu");
    }
  };

  const confirmDelete = async () => {
    if (!currentItem) return;
    try {
      await apiDeleteSymptom(currentItem.id);
      setDeleteModalOpen(false);
      load();
    } catch(e) {
      alert(e?.response?.data?.error || "Lỗi khi xóa");
    }
  };
  
  const filteredItems = useMemo(() =>
    items.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    ), [items, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Quản lý Triệu chứng</h1>
        <div className="flex gap-3">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3"><FiSearch className="text-gray-400" /></span>
            <input
              type="text"
              placeholder="Tìm kiếm triệu chứng..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full sm:w-56 pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500"
            />
          </div>
          <button onClick={handleAdd} className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700">
            <FiPlus /> Thêm mới
          </button>
        </div>
      </div>
      
      {err && <div className="bg-red-100 text-red-700 p-3 rounded-lg">{err}</div>}

      <div className="bg-white border border-gray-200 rounded-2xl shadow-md overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left font-semibold text-gray-600 p-4 w-20">ID</th>
              <th className="text-left font-semibold text-gray-600 p-4">Tên Triệu chứng</th>
              <th className="text-left font-semibold text-gray-600 p-4 w-32">Thao tác</th>
            </tr>
          </thead>
          
          {loading ? <TableSkeleton /> : (
            <tbody>
              {filteredItems.map(item => (
                <tr key={item.id} className="border-t hover:bg-gray-50">
                  <td className="p-4 text-gray-500">{item.id}</td>
                  <td className="p-4 font-medium text-gray-800">{item.name}</td>
                  <td className="p-4 flex gap-4">
                    <button onClick={() => handleEdit(item)} className="text-blue-600 hover:text-blue-800" title="Sửa"><FiEdit3 size={16}/></button>
                    <button onClick={() => handleDelete(item)} className="text-red-600 hover:text-red-800" title="Xóa"><FiTrash2 size={16}/></button>
                  </td>
                </tr>
              ))}
              {!loading && filteredItems.length === 0 && (
                <tr><td colSpan="3" className="p-6 text-center text-gray-500">Không có dữ liệu.</td></tr>
              )}
            </tbody>
          )}
        </table>
      </div>

      <AddEditSymptomModal 
        isOpen={isAddEditModalOpen}
        onClose={() => setAddEditModalOpen(false)}
        onSave={handleSave}
        symptom={currentItem}
      />
      <ConfirmationModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        item={currentItem}
      />
    </div>
  );
}