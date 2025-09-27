import { useEffect, useState, useMemo } from 'react';
import {
  apiAdminGetMapping,
  apiAdminSetMapping,
  apiCreateDisease,
  apiDeleteDisease, // <-- NEW
} from '../../api/admin';
import { apiGetDiseases, apiGetSymptoms } from '../../api/catalog';
import { toList } from '../../utils/toList';
import { FiSearch, FiCheckCircle, FiChevronRight } from 'react-icons/fi';

/* ========================== SKELETONS ========================== */

const ListSkeleton = ({ items = 5 }) => (
  <div className="space-y-2">
    {Array.from({ length: items }).map((_, i) => (
      <div key={i} className="h-10 bg-gray-200 rounded-lg animate-pulse"></div>
    ))}
  </div>
);

const GridSkeleton = ({ items = 12 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
    {Array.from({ length: items }).map((_, i) => (
      <div key={i} className="h-12 bg-gray-200 rounded-lg animate-pulse"></div>
    ))}
  </div>
);

/* ===================== HELPERS / NORMALIZE ===================== */

// Chuẩn hoá object bệnh về {id, name, ...} từ nhiều cấu trúc khác nhau
function normalizeDisease(anyObj) {
  if (!anyObj) return null;
  const cands = [
    anyObj,
    anyObj.data,
    anyObj.server,
    anyObj.created,
    anyObj.result,
    anyObj.disease,
    anyObj.item,
  ].filter(Boolean);

  for (const o of cands) {
    if (o && typeof o === 'object') {
      const id = o.id ?? o.pk ?? null;
      const name = o.name ?? o.title ?? null;
      if (id && name) {
        return {
          id,
          name,
          description: o.description ?? '',
          aliases: o.aliases ?? '',
          popularity: Number(o.popularity ?? 0),
        };
      }
    }
  }
  return null;
}

/* ====================== MODAL THÊM BỆNH ======================= */

function AddDiseaseModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    aliases: '',
    popularity: 0,
  });
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: name === 'popularity' ? Number(value) || 0 : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      alert('Tên bệnh không được để trống');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        aliases: form.aliases.trim(),
        popularity: form.popularity,
      };
      const res = await apiCreateDisease(payload);
      // Truyền cả dữ liệu server lẫn payload name cho fallback
      onCreated?.({ server: res?.data, payloadName: payload.name });
      onClose?.();
    } catch (err) {
      console.error('Tạo bệnh thất bại:', err);
      const msg = err?.response?.data?.error || 'Không tạo được bệnh. Vui lòng kiểm tra lại.';
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Thêm bệnh mới</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Tên bệnh *</label>
            <input
              name="name"
              value={form.name}
              onChange={onChange}
              className="w-full border rounded-lg px-3 py-2"
              placeholder="VD: Viêm xoang"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Mô tả</label>
            <textarea
              name="description"
              value={form.description}
              onChange={onChange}
              className="w-full border rounded-lg px-3 py-2"
              rows={3}
              placeholder="Mô tả ngắn..."
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Tên gọi khác (aliases)</label>
              <input
                name="aliases"
                value={form.aliases}
                onChange={onChange}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Ngăn cách bằng dấu phẩy"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Độ phổ biến</label>
              <input
                type="number"
                name="popularity"
                value={form.popularity}
                onChange={onChange}
                className="w-full border rounded-lg px-3 py-2"
                min={0}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border">
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white disabled:bg-blue-400"
            >
              {submitting ? 'Đang lưu...' : 'Tạo bệnh'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ======================== COMPONENT CHÍNH ======================= */

export default function Mapping() {
  const [diseases, setDiseases] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [currentDiseaseId, setCurrentDiseaseId] = useState(null);
  const [checkedSymptoms, setCheckedSymptoms] = useState([]);

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingMapping, setLoadingMapping] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [deleting, setDeleting] = useState(false); // <-- NEW
  const [diseaseSearch, setDiseaseSearch] = useState('');
  const [symptomSearch, setSymptomSearch] = useState('');
  const [openAddDisease, setOpenAddDisease] = useState(false);

  // Load initial
  useEffect(() => {
    (async () => {
      try {
        const [diseasesRes, symptomsRes] = await Promise.all([apiGetDiseases(), apiGetSymptoms()]);
        setDiseases(toList(diseasesRes));
        setSymptoms(toList(symptomsRes));
      } catch (e) {
        console.error('Failed to load initial data', e);
      } finally {
        setLoadingInitial(false);
      }
    })();
  }, []);

  // Load mapping khi chọn bệnh
  useEffect(() => {
    if (!currentDiseaseId) {
      setCheckedSymptoms([]);
      return;
    }
    (async () => {
      setLoadingMapping(true);
      try {
        const res = await apiAdminGetMapping(currentDiseaseId);
        const ids = Array.isArray(res?.data?.symptom_ids) ? res.data.symptom_ids : [];
        setCheckedSymptoms(ids);
      } catch (e) {
        console.error('Failed to load mapping', e);
        setCheckedSymptoms([]);
      } finally {
        setLoadingMapping(false);
      }
    })();
  }, [currentDiseaseId]);

  // Lọc
  const filteredDiseases = useMemo(() => {
    const q = diseaseSearch.toLowerCase();
    return diseases.filter((d) => (d.name || '').toLowerCase().includes(q));
  }, [diseases, diseaseSearch]);

  const filteredSymptoms = useMemo(() => {
    const q = symptomSearch.toLowerCase();
    return symptoms.filter((s) => (s.name || '').toLowerCase().includes(q));
  }, [symptoms, symptomSearch]);

  const toggleSymptom = (id) => {
    setCheckedSymptoms((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSave = async () => {
    if (!currentDiseaseId) return;
    setSaving(true);
    setSuccess(false);
    try {
      await apiAdminSetMapping(currentDiseaseId, checkedSymptoms);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (error) {
      console.error('Lỗi khi lưu mapping:', error);
      const msg = error?.response?.data?.error || 'Lưu không thành công! Vui lòng kiểm tra lại.';
      alert(msg);
    } finally {
      setSaving(false);
    }
  };

  const currentDisease = diseases.find((d) => d.id === currentDiseaseId) || null;

  // Khi tạo bệnh xong
  const handleDiseaseCreated = async (created) => {
    const norm = normalizeDisease(created);
    if (norm) {
      setDiseases((prev) => [{ ...norm }, ...prev.filter((x) => x.id !== norm.id)]);
      setDiseaseSearch('');
      setCurrentDiseaseId(norm.id);
      return;
    }
    // fallback: reload, tìm theo tên
    const payloadName =
      created?.payloadName ||
      created?.name ||
      created?.data?.name ||
      created?.server?.name ||
      '';
    try {
      const res = await apiGetDiseases();
      const list = toList(res);
      setDiseases(list);
      const found = list.find((x) => (x.name || '').toLowerCase() === payloadName.toLowerCase());
      if (found?.id) {
        setDiseaseSearch('');
        setCurrentDiseaseId(found.id);
      }
    } catch (e) {
      console.warn('Reload diseases failed after create:', e);
    }
  };

  // Xoá bệnh
  const handleDeleteDisease = async () => {
    if (!currentDiseaseId) return;
    const cur = diseases.find((d) => d.id === currentDiseaseId);
    const name = cur?.name || 'bệnh này';
    if (!confirm(`Bạn có chắc muốn xóa "${name}"?`)) return;

    setDeleting(true);
    try {
      await apiDeleteDisease(currentDiseaseId);
      setDiseases((prev) => prev.filter((d) => d.id !== currentDiseaseId));
      setCurrentDiseaseId(null);
      setCheckedSymptoms([]);
      setDiseaseSearch('');
    } catch (err) {
      console.error('Xóa bệnh thất bại:', err);
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.detail ||
        'Không thể xóa bệnh. Có thể còn mapping/đang được tham chiếu.';
      alert(msg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Gán Triệu chứng cho Bệnh</h1>
        <p className="text-gray-500 mt-1">
          Chọn một bệnh từ danh sách bên trái, sau đó chọn các triệu chứng tương ứng ở bên phải.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cột trái: Danh sách bệnh */}
        <div className="lg:col-span-1 bg-white p-4 rounded-2xl shadow-md border border-gray-200 flex flex-col">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-gray-700">Bước 1: Chọn bệnh</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOpenAddDisease(true)}
                className="text-sm px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                + Thêm bệnh
              </button>
              <button
                type="button"
                onClick={handleDeleteDisease}
                disabled={!currentDiseaseId || deleting}
                className="text-sm px-3 py-1.5 rounded-lg border border-red-500 text-red-600 hover:bg-red-50 disabled:opacity-60"
                title={currentDiseaseId ? 'Xóa bệnh đang chọn' : 'Chọn một bệnh để xóa'}
              >
                {deleting ? 'Đang xóa...' : 'Xóa bệnh'}
              </button>
            </div>
          </div>

          <div className="relative mb-3">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <FiSearch className="text-gray-400" />
            </span>
            <input
              type="text"
              placeholder="Tìm bệnh..."
              value={diseaseSearch}
              onChange={(e) => setDiseaseSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300"
            />
          </div>

          <div className="flex-1 overflow-y-auto pr-2">
            {loadingInitial ? (
              <ListSkeleton />
            ) : (
              <div className="space-y-2">
                {!filteredDiseases.length && diseaseSearch.trim() && (
                  <button
                    onClick={() => setOpenAddDisease(true)}
                    className="w-full text-left px-4 py-2 rounded-lg border border-dashed hover:bg-gray-50"
                  >
                    Không thấy “{diseaseSearch}”?{' '}
                    <span className="text-blue-600 underline">Thêm bệnh mới</span>
                  </button>
                )}

                {filteredDiseases.map((d) => (
                  <button
                    key={d.id ?? d.name}
                    onClick={() => d.id && setCurrentDiseaseId(d.id)}
                    className={
                      'w-full text-left px-4 py-2 rounded-lg transition-colors flex items-center justify-between ' +
                      (currentDiseaseId === d.id
                        ? 'bg-blue-600 text-white font-semibold'
                        : 'hover:bg-gray-100')
                    }
                  >
                    {d.name || '(Chưa có tên)'}
                    {currentDiseaseId === d.id && <FiChevronRight size={20} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Cột phải: Danh sách triệu chứng */}
        <div className="lg:col-span-2 bg-white p-4 rounded-2xl shadow-md border border-gray-200">
          {!currentDiseaseId ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              Vui lòng chọn một bệnh để bắt đầu
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <h2 className="text-lg font-semibold text-gray-700 mb-3">
                Bước 2: Gán triệu chứng cho "{currentDisease ? currentDisease.name : ''}"
              </h2>

              <div className="relative mb-3">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <FiSearch className="text-gray-400" />
                </span>
                <input
                  type="text"
                  placeholder="Tìm triệu chứng..."
                  value={symptomSearch}
                  onChange={(e) => setSymptomSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300"
                />
              </div>

              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-gray-600">
                  Đã chọn: <span className="font-bold text-blue-600">{checkedSymptoms.length}</span> / {symptoms.length}
                </p>
                <button
                  type="button"
                  onClick={() => setCheckedSymptoms([])}
                  disabled={loadingMapping || !checkedSymptoms.length}
                  className="text-sm px-3 py-1.5 rounded-lg border hover:bg-gray-50 disabled:opacity-60"
                >
                  Bỏ chọn hết
                </button>
              </div>

              <div className="flex-1 overflow-y-auto border rounded-lg p-3">
                {loadingMapping ? (
                  <GridSkeleton />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredSymptoms.map((s) => (
                      <label
                        key={s.id}
                        className={
                          'flex items-center p-3 rounded-lg border-2 cursor-pointer transition-colors ' +
                          (checkedSymptoms.includes(s.id)
                            ? 'bg-blue-50 border-blue-500 font-semibold'
                            : 'hover:border-gray-400')
                        }
                      >
                        <input
                          type="checkbox"
                          className="hidden"
                          checked={checkedSymptoms.includes(s.id)}
                          onChange={() => toggleSymptom(s.id)}
                        />
                        <span className="flex-1">{s.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center gap-4">
                <button
                  onClick={handleSave}
                  disabled={saving || loadingMapping}
                  className="inline-flex items-center justify-center px-6 py-2 rounded-lg bg-blue-600 text-white font-semibold disabled:bg-blue-400"
                >
                  {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
                {success && (
                  <div className="flex items-center gap-2 text-green-600">
                    <FiCheckCircle />
                    <span>Đã lưu thành công!</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal tạo bệnh */}
      <AddDiseaseModal
        open={openAddDisease}
        onClose={() => setOpenAddDisease(false)}
        onCreated={handleDiseaseCreated}
      />
    </div>
  );
}
