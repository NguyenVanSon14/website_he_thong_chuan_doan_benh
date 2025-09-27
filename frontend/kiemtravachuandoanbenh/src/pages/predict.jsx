// src/pages/Predict.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiX,
  FiActivity,
  FiAlertTriangle,
  FiCheckCircle,
  FiChevronRight,
  FiArrowLeft,
  FiUser,
} from "react-icons/fi";
import { apiGetSymptoms } from "../api/catalog";
import { apiPredict } from "../api/predict";
import { useAuth } from "../context/AuthContext";

const MAX_SELECTED = 10;

function normalize(str = "") {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function useDebounced(value, delay = 200) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

// Vòng tròn xác suất
const ProbabilityCircle = ({ probability }) => {
  const percent = Math.round((probability || 0) * 100);
  const color =
    percent > 70 ? "text-red-600" : percent > 40 ? "text-yellow-600" : "text-green-600";
  return (
    <div
      className={`flex-shrink-0 w-20 h-20 rounded-full flex flex-col items-center justify-center border-4 ${color.replace(
        "text",
        "border"
      )}`}
    >
      <span className={`text-2xl font-bold ${color}`}>{percent}</span>
      <span className="text-xs text-gray-500">%</span>
    </div>
  );
};

export default function Predict() {
  const navigate = useNavigate();
  const { user } = useAuth(); // { email, name, ... } nếu đã đăng nhập

  const [allSymptoms, setAllSymptoms] = useState([]);
  const [query, setQuery] = useState("");
  const qDebounced = useDebounced(query);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  // helper avatar (gravatar fallback)
  const email = user?.email || "";
  const displayName = user?.name || email || "Khách";
  const avatar = email
    ? `https://www.gravatar.com/avatar/${btoa(email).replace(/=+$/, "")}?d=identicon&s=64`
    : null;

  useEffect(() => {
    (async () => {
      try {
        const res = await apiGetSymptoms();
        const list = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
          ? res.data
          : [];
        setAllSymptoms(
          list
            .map((x, i) => ({ id: x.id ?? i, name: String(x.name ?? "").trim() }))
            .filter((s) => s.name)
        );
      } catch (e) {
        console.error("Load symptoms error", e);
        setAllSymptoms([
          { id: 1, name: "Sốt" },
          { id: 2, name: "Ho" },
          { id: 3, name: "Đau đầu" },
        ]);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    if (!qDebounced) return allSymptoms.slice(0, 20);
    return allSymptoms
      .filter((s) => normalize(s.name).includes(normalize(qDebounced)))
      .slice(0, 20);
  }, [qDebounced, allSymptoms]);

  const quickChips = useMemo(() => {
    const popular = ["Sốt", "Ho", "Đau đầu", "Đau họng", "Đau bụng", "Buồn nôn", "Mệt mỏi"];
    const mapByName = new Map(allSymptoms.map((s) => [normalize(s.name), s]));
    return popular.map((name) => mapByName.get(normalize(name))).filter(Boolean);
  }, [allSymptoms]);

  const addSymptom = (s) => {
    if (!s?.id || selected.some((x) => x.id === s.id) || selected.length >= MAX_SELECTED) return;
    setSelected((prev) => [...prev, { id: s.id, name: s.name }]);
    setQuery("");
    inputRef.current?.focus();
  };

  const removeSymptom = (id) => setSelected((prev) => prev.filter((x) => x.id !== id));

  const handlePredict = async () => {
    if (loading || selected.length === 0) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await apiPredict({ symptoms: selected.map((s) => s.id) });

      // Ưu tiên cấu trúc mới: { items: [...] }
      let items = res?.data?.items ?? [];
      // Fallback nếu backend trả cấu trúc cũ
      if (!items.length && (res?.data?.benh || res?.data?.ty_le)) {
        items = [
          {
            disease: res.data.benh,
            probability: Number(res.data.ty_le || 0) / 100,
            summary: res.data.ket_qua || "",
          },
        ];
      }

      setResult({ items });
    } catch (e) {
      // nếu thiếu quyền -> chuyển login
      if (e?.response?.status === 401) {
        navigate("/login", { state: { from: "/predict" } });
        return;
      }
      const msg =
        e?.response?.data?.error || "Không thể lấy gợi ý. Vui lòng thử lại sau.";
      setResult({ items: [], error: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-6 md:py-8">
        {/* Top bar: Back + User info */}
        <div className="mb-4 flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 text-slate-700 hover:text-slate-900"
            title="Về trang chủ"
          >
            <FiArrowLeft />
            <span>Về trang chủ</span>
          </button>

          <div className="flex items-center gap-3">
            {avatar ? (
              <img
                src={avatar}
                alt={displayName}
                className="h-8 w-8 rounded-full border"
                loading="lazy"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center">
                <FiUser className="text-slate-600" />
              </div>
            )}
            <div className="text-right">
              <div className="text-sm font-medium text-slate-800">{displayName}</div>
              <div className="text-xs text-slate-500">
                {email ? email : "Khách (chưa đăng nhập)"}
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mb-6">
          <FiActivity className="mx-auto text-5xl text-blue-600 mb-2" />
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
            Hỗ trợ Chuẩn đoán Sơ bộ
          </h1>
          <p className="text-gray-600 mt-2">
            Dựa trên các triệu chứng bạn cung cấp, AI sẽ đưa ra những gợi ý ban đầu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Cột trái: Nhập liệu */}
          <div className="md:col-span-2 space-y-4">
            <div className="bg-white p-4 rounded-xl border">
              <h2 className="font-semibold text-lg mb-2">1. Chọn triệu chứng của bạn</h2>
              <div className="min-h-[52px] border rounded-lg p-2 flex flex-wrap gap-2 bg-slate-50">
                {selected.length === 0 && (
                  <span className="text-sm text-gray-400 px-1">
                    Các triệu chứng đã chọn...
                  </span>
                )}
                {selected.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded-full"
                  >
                    {s.name}
                    <button
                      type="button"
                      onClick={() => removeSymptom(s.id)}
                      className="hover:text-blue-900"
                    >
                      <FiX size={14} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-3 relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm triệu chứng..."
                  className="pl-9 pr-3 py-2 w-full border rounded-lg"
                />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border">
              <h3 className="text-sm font-semibold text-gray-600 mb-2">Gợi ý</h3>
              <div className="max-h-40 overflow-auto pr-2">
                {filtered.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => addSymptom(s)}
                    className="w-full text-left text-sm p-2 rounded-md hover:bg-gray-100"
                  >
                    {s.name}
                  </button>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t">
                <p className="text-sm font-semibold text-gray-600 mb-2">Phổ biến:</p>
                <div className="flex flex-wrap gap-2">
                  {quickChips.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => addSymptom(s)}
                      className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full hover:bg-gray-200"
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handlePredict}
                disabled={selected.length === 0 || loading}
                className="mt-4 w-full py-3 rounded-lg text-white font-semibold inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? "Đang phân tích..." : `Phân tích ${selected.length} triệu chứng`}
                {!loading && <FiChevronRight />}
              </button>
            </div>
          </div>

          {/* Cột phải: Kết quả */}
          <div className="md:col-span-3 bg-white p-4 rounded-xl border">
            <h2 className="font-semibold text-lg mb-2">2. Kết quả gợi ý</h2>
            <div className="text-sm text-gray-500 bg-slate-50 p-2 rounded-md mb-4">
              {email
                ? `Chào mừng, ${email}. Kết quả sẽ được lưu vào lịch sử của bạn.`
                : "Bạn đang chẩn đoán với tư cách khách. Đăng nhập để lưu lịch sử."}
            </div>

            <div className="space-y-3">
              {loading && (
                <div className="text-center py-10 text-gray-500 animate-pulse">
                  Đang phân tích...
                </div>
              )}
              {!result && !loading && (
                <div className="text-center py-10 text-gray-400">
                  <FiCheckCircle className="mx-auto text-4xl mb-2" />
                  <p>Kết quả sẽ hiển thị tại đây.</p>
                </div>
              )}
              {result?.error && (
                <div className="text-center py-10 text-red-600">
                  <FiAlertTriangle className="mx-auto text-4xl mb-2" />
                  <p>{result.error}</p>
                </div>
              )}
              {result && !result.error && result.items.length === 0 && (
                <div className="text-center py-10 text-gray-500">
                  <FiAlertTriangle className="mx-auto text-4xl mb-2" />
                  <p>Không tìm thấy gợi ý phù hợp. Vui lòng thử lại với các triệu chứng khác.</p>
                </div>
              )}
              {result?.items?.map((it, idx) => (
                <div
                  key={idx}
                  className="border rounded-lg p-4 flex items-center gap-4 hover:border-blue-300 transition-colors"
                >
                  <ProbabilityCircle probability={it.probability} />
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{it.disease}</h3>
                    <p className="text-sm text-gray-600 mt-1">{it.summary}</p>
                  </div>
                </div>
              ))}

              {/* Nút quay về trang chủ ở dưới kết quả */}
              <div className="pt-4">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-slate-700 hover:text-slate-900"
                  title="Về trang chủ"
                >
                  <FiArrowLeft />
                  <span>Về trang chủ</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
