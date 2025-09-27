import { useEffect, useState, useMemo } from "react";
import {
  apiAdminListDiseases,
  apiCreateDisease,
  apiUpdateDisease,
  apiDeleteDisease,
} from "../../api/admin";
import { toList } from "../../utils/toList";

// Icons
import { FiPlus, FiSearch, FiEdit3, FiTrash2 } from "react-icons/fi";

// --- COMPONENT CON (Modal Thêm/Sửa) ---
const AddEditDiseaseModal = ({ isOpen, onClose, onSave, disease, saving }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (disease) {
      setName(disease.name || "");
      setDescription(disease.description || "");
    } else {
      setName("");
      setDescription("");
    }
  }, [disease, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ id: disease?.id, name: name.trim(), description: description.trim() });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-lg">
        <h3 className="text-lg font-bold text-gray-800">
          {disease ? "Chỉnh sửa thông tin bệnh" : "Thêm bệnh mới"}
        </h3>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Tên bệnh</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Mô tả</label>
            <textarea
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- COMPONENT CHÍNH ---
export default function AdminDiseases() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await apiAdminListDiseases();
      setItems(toList(res)); // util của bạn: trả về res.data.items || res.data || []
    } catch (e) {
      setErr(e?.response?.data?.error || "Lỗi tải danh sách");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Lọc
  const filteredItems = useMemo(
    () =>
      items.filter((item) =>
        (item.name || "").toLowerCase().includes(searchTerm.toLowerCase())
      ),
    [items, searchTerm]
  );

  // Thêm
  const handleAdd = () => {
    setCurrentItem(null);
    setIsModalOpen(true);
  };

  // Sửa
  const handleEdit = (item) => {
    setCurrentItem(item);
    setIsModalOpen(true);
  };

  // Lưu (Thêm/Sửa)
  const handleSave = async (data) => {
    if (!data.name) {
      alert("Vui lòng nhập tên bệnh");
      return;
    }
    try {
      setSaving(true);
      if (data.id) {
        await apiUpdateDisease(data.id, { name: data.name, description: data.description });
      } else {
        await apiCreateDisease({ name: data.name, description: data.description });
      }
      setIsModalOpen(false);
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || "Không lưu được. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  // Xoá
  const handleDelete = async (item) => {
    if (!confirm(`Xoá bệnh "${item.name}"?`)) return;
    try {
      setDeletingId(item.id);
      await apiDeleteDisease(item.id);
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || "Không xoá được. Vui lòng thử lại.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Quản lý Bệnh</h1>
        <div className="flex gap-3">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <FiSearch className="text-gray-400" />
            </span>
            <input
              type="text"
              placeholder="Tìm kiếm bệnh..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-56 pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500"
            />
          </div>
          <button
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700"
          >
            <FiPlus /> Thêm mới
          </button>
        </div>
      </div>

      {err && <div className="bg-red-100 text-red-700 p-3 rounded-lg">{err}</div>}

      <div className="bg-white border border-gray-200 rounded-2xl shadow-md overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left font-semibold text-gray-600 p-4">ID</th>
              <th className="text-left font-semibold text-gray-600 p-4">Tên Bệnh</th>
              <th className="text-left font-semibold text-gray-600 p-4">Mô tả</th>
              <th className="text-left font-semibold text-gray-600 p-4">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="p-6 text-center text-gray-500">
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <tr key={item.id} className="border-t hover:bg-gray-50">
                  <td className="p-4 text-gray-500">{item.id}</td>
                  <td className="p-4 font-medium text-gray-800">{item.name}</td>
                  <td
                    className="p-4 text-gray-600 max-w-sm truncate"
                    title={item.description}
                  >
                    {item.description || (
                      <span className="text-gray-400">Chưa có mô tả</span>
                    )}
                  </td>
                  <td className="p-4 flex gap-3">
                    <button
                      onClick={() => handleEdit(item)}
                      className="text-blue-600 hover:text-blue-800"
                      title="Sửa"
                    >
                      <FiEdit3 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50"
                      disabled={deletingId === item.id}
                      title="Xoá"
                    >
                      {deletingId === item.id ? "..." : <FiTrash2 size={16} />}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="p-6 text-center text-gray-500">
                  Không có dữ liệu.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AddEditDiseaseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        saving={saving}
        disease={currentItem}
      />
    </div>
  );
}
