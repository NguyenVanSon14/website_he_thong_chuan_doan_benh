// src/pages/History.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // <-- Import hook để lấy thông tin người dùng
import { FiClock, FiDownload, FiPlus, FiHome, FiChevronRight, FiActivity } from 'react-icons/fi';

// Dữ liệu mẫu vẫn giữ nguyên để hiển thị tượng trưng
const mockHistoryData = [
  { id: 1, disease: 'Cảm cúm', probability: 0.85, result: 'Nguy cơ cao', predicted_at: '2025-08-15T10:30:00Z' },
  { id: 2, disease: 'Viêm họng', probability: 0.72, result: 'Có khả năng', predicted_at: '2025-08-12T15:00:00Z' },
  { id: 3, disease: 'Đau dạ dày', probability: 0.65, result: 'Cần theo dõi thêm', predicted_at: '2025-07-28T09:15:00Z' },
];

// Component Skeleton cho trạng thái đang tải
const HistoryItemSkeleton = () => (
  <div className="bg-white border rounded-xl p-4 flex items-center gap-4 animate-pulse">
    <div className="w-20 h-20 rounded-full bg-slate-200 flex-shrink-0"></div>
    <div className="flex-grow space-y-2">
      <div className="h-5 bg-slate-200 rounded w-2/3"></div>
      <div className="h-4 bg-slate-200 rounded w-1/3"></div>
    </div>
    <div className="h-4 bg-slate-200 rounded w-1/4"></div>
  </div>
);

// Component nhỏ để hiển thị vòng tròn xác suất (giữ nguyên)
const ProbabilityCircle = ({ probability }) => {
  const percent = Math.round((probability || 0) * 100);
  const color = percent > 75 ? 'text-red-600' : percent > 50 ? 'text-yellow-600' : 'text-green-600';
  const ringColor = percent > 75 ? 'border-red-500' : percent > 50 ? 'border-yellow-500' : 'border-green-500';
  return (
    <div className={`flex-shrink-0 w-20 h-20 rounded-full flex flex-col items-center justify-center border-4 ${ringColor}`}>
      <span className={`text-2xl font-bold ${color}`}>{percent}</span>
      <span className="text-xs text-slate-500">%</span>
    </div>
  );
};

export default function History() {
  const { user } = useAuth(); // <-- Lấy thông tin người dùng từ context
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setHistory(mockHistoryData);
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('vi-VN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });

  // --- Render Trạng thái Đang tải (Nâng cấp với Skeleton) ---
  if (isLoading) {
    return (
      <>
        <div className="bg-white border rounded-xl p-6 mb-6">
          <div className="h-8 bg-slate-200 rounded w-1/3 animate-pulse"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2 mt-2 animate-pulse"></div>
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <HistoryItemSkeleton key={i} />)}
        </div>
      </>
    );
  }

  // --- Render Trạng thái Trống (Nâng cấp với nhiều lựa chọn hơn) ---
  if (history.length === 0) {
    return (
      <div className="text-center py-20 bg-white border rounded-2xl">
        <FiActivity className="mx-auto text-5xl text-emerald-400 mb-4" />
        <h2 className="text-2xl font-bold text-slate-800">Bạn chưa có lịch sử chẩn đoán nào</h2>
        <p className="text-slate-600 mt-2">Hãy bắt đầu lần chẩn đoán đầu tiên, kết quả sẽ được lưu tại đây.</p>
        <div className="mt-8 flex items-center justify-center gap-4">
            <Link 
              to="/predict"
              className="inline-flex items-center gap-2 bg-emerald-500 text-white font-semibold py-2 px-5 rounded-lg hover:bg-emerald-600 transition"
            >
              <FiPlus /> Chẩn đoán mới
            </Link>
            <Link 
              to="/"
              className="inline-flex items-center gap-2 text-emerald-600 font-semibold py-2 px-5 rounded-lg hover:bg-emerald-50 transition"
            >
               <FiHome /> Quay về trang chủ
            </Link>
        </div>
      </div>
    );
  }

  // --- Render Danh sách Lịch sử (Giao diện hoàn chỉnh) ---
  return (
    <div>
      {/* Header của trang - Cá nhân hóa và thêm nút hành động */}
      <div className="bg-white border rounded-xl p-6 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
              <div>
                  <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
                      <FiClock />
                      Lịch sử Chẩn đoán
                  </h1>
                  {/* Hiển thị tên người dùng */}
                  <p className="text-slate-600 mt-1">
                      Chào mừng trở lại, <span className="font-semibold text-emerald-600">{user?.name || 'bạn'}</span>. Dưới đây là kết quả của bạn.
                  </p>
              </div>
              <div className="mt-4 sm:mt-0 flex items-center gap-3">
                  <button className="flex items-center gap-2 text-sm bg-slate-100 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-200 transition-colors">
                      <FiDownload />
                      Xuất CSV
                  </button>
                  <Link to="/predict" className="flex items-center gap-2 text-sm bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600 transition-colors shadow">
                      <FiPlus />
                      Chẩn đoán mới
                  </Link>
              </div>
          </div>
      </div>

      {/* Danh sách các kết quả */}
      <div className="space-y-4">
        {history.map((item) => (
          <div 
            key={item.id} 
            className="bg-white border rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4 hover:border-emerald-400 hover:bg-emerald-50 transition-all duration-200 cursor-pointer"
          >
            <ProbabilityCircle probability={item.probability} />
            <div className="flex-grow text-center sm:text-left">
              <h3 className="font-semibold text-lg text-slate-800">{item.disease}</h3>
              <p className="text-slate-600 text-sm">{item.result}</p>
            </div>
            <div className="text-sm text-slate-500 mt-2 sm:mt-0">
              {formatDate(item.predicted_at)}
            </div>
            <FiChevronRight className="text-slate-400 hidden sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}