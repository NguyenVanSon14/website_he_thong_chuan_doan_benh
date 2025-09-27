import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authcontext";
import { apiAdminListUsers } from "../../api/admin";
import { apiGetDiseases, apiGetSymptoms } from "../../api/catalog";

// Chart.js - Thêm Pie và ArcElement cho biểu đồ tròn
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement, // <-- Thêm cho biểu đồ tròn
  Title,
  Tooltip,
  Legend,
} from "chart.js";

// Icons
import { FiUsers, FiLogOut, FiBarChart2, FiPieChart } from "react-icons/fi";
import { FaStethoscope, FaClipboardList, FaUserPlus, FaPlusCircle } from "react-icons/fa";

// Register chart.js parts once - Thêm ArcElement
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

/* --------------------------------- Utils ---------------------------------- */

function safeCount(res) {
  if (!res) return 0;
  const d = res?.data;
  if (Array.isArray(d)) return d.length;
  if (d?.total !== undefined) return d.total;
  if (d?.count !== undefined) return d.count;
  if (Array.isArray(d?.items)) return d.items.length;
  if (Array.isArray(d?.data)) return d.data.length;
  return 0;
}

function toArray(res) {
  if (!res) return [];
  const d = res?.data;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.items)) return d.items;
  if (Array.isArray(d?.data)) return d.data;
  return [];
}

function getCreationDate(item) {
  if (!item) return null;
  const candidates = [
    item.created_at, item.date_joined, item.createdAt,
    item.joined_at, item.created, item.signup_time,
    item.updated_at, item.updated,
  ].filter(Boolean);
  if (!candidates.length) return null;
  for (const val of candidates) {
    const t = typeof val === "number" ? new Date(val) : new Date(String(val));
    if (!Number.isNaN(t.getTime())) return t;
  }
  return null;
}

function lastNMonths(n = 6) {
  const labels = [], ranges = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = new Date(d.getFullYear(), d.getMonth(), 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    labels.push(`Tháng ${d.getMonth() + 1}/${d.getFullYear()}`);
    ranges.push({ start, end });
  }
  return { labels, ranges };
}

// Hàm tạo màu ngẫu nhiên cho biểu đồ tròn
const generateColors = (numColors) => {
  const colors = [];
  for (let i = 0; i < numColors; i++) {
    const r = Math.floor(Math.random() * 200);
    const g = Math.floor(Math.random() * 200);
    const b = Math.floor(Math.random() * 200);
    colors.push(`rgba(${r}, ${g}, ${b}, 0.6)`);
  }
  return colors;
};


/* ------------------------------- UI pieces -------------------------------- */

const StatCard = ({ icon, title, value, color, loading }) => {
    // ... (Không thay đổi)
  const colorClasses = { blue: "bg-blue-100 text-blue-600", green: "bg-green-100 text-green-600", orange: "bg-orange-100 text-orange-600" };
  if (loading) { return (<div className="bg-white p-6 rounded-2xl shadow-md animate-pulse"><div className="h-8 w-24 bg-gray-200 rounded"></div><div className="h-10 w-16 bg-gray-200 rounded mt-2"></div></div>); }
  return (<div className="bg-white p-6 rounded-2xl shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1"><div className="flex items-center space-x-4"><div className={`p-3 rounded-full ${colorClasses[color]}`}>{icon}</div><div><p className="text-sm font-medium text-gray-500">{title}</p><p className="text-3xl font-bold text-gray-800">{value}</p></div></div></div>);
};

const GrowthChart = ({ title, datasetLabel, items, color }) => {
    // ... (Không thay đổi)
  const hasTime = items.some(item => getCreationDate(item)); if (!hasTime) return null;
  const { labels, ranges } = lastNMonths(6);
  const counts = ranges.map(({ start, end }) => items.reduce((acc, item) => { const t = getCreationDate(item); if (t && t >= start && t < end) acc++; return acc; }, 0));
  const colorMap = { blue: { bg: 'rgba(59, 130, 246, 0.5)', border: 'rgba(59, 130, 246, 1)' }, green: { bg: 'rgba(16, 185, 129, 0.5)', border: 'rgba(16, 185, 129, 1)' }, orange: { bg: 'rgba(249, 115, 22, 0.5)', border: 'rgba(249, 115, 22, 1)' }};
  const selectedColor = colorMap[color] || colorMap.blue;
  const chartData = { labels, datasets: [{ label: datasetLabel, data: counts, backgroundColor: selectedColor.bg, borderColor: selectedColor.border, borderWidth: 1, borderRadius: 5, }] };
  const chartOptions = { responsive: true, plugins: { legend: { position: "top" }, title: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } };
  return (<div className="bg-white p-6 rounded-2xl shadow-md h-full"><h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center"><FiBarChart2 className="mr-2" />{title}</h3><Bar options={chartOptions} data={chartData} /></div>);
};

const RecentAdditions = ({ title, items, renderText }) => {
    // ... (Không thay đổi)
  const listWithTime = items.map(item => ({ ...item, _t: getCreationDate(item) })).filter(item => item._t);
  if (!listWithTime.length) return null;
  const recent = listWithTime.sort((a, b) => b._t - a._t).slice(0, 5);
  return (<div className="bg-white p-6 rounded-2xl shadow-md h-full"><h3 className="text-lg font-semibold text-gray-700 mb-4">{title}</h3><ul className="space-y-4">{recent.map((item, i) => (<li key={item.id ?? i} className="flex items-center space-x-3"><div className="p-2 bg-gray-100 rounded-full"><FaPlusCircle className="text-gray-500" /></div><div className="flex-1"><p className="font-medium text-gray-800 text-sm">{renderText(item)}</p><p className="text-xs text-gray-400">{item._t?.toLocaleString?.() || ""}</p></div></li>))}</ul></div>);
};

// COMPONENT MỚI: Biểu đồ tròn phân loại
const CategoryPieChart = ({ title, items, categoryKey }) => {
  if (!items || items.length === 0) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-md h-full flex items-center justify-center">
        <p className="text-gray-500">Không có dữ liệu để hiển thị.</p>
      </div>
    );
  }

  const categoryCounts = items.reduce((acc, item) => {
    const category = item[categoryKey] || "Chưa phân loại";
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  const labels = Object.keys(categoryCounts);
  const dataCounts = Object.values(categoryCounts);

  if (labels.length === 0) {
     return (
      <div className="bg-white p-6 rounded-2xl shadow-md h-full flex items-center justify-center">
        <p className="text-gray-500">Không tìm thấy danh mục nào.</p>
      </div>
    );
  }

  const chartData = {
    labels,
    datasets: [{
      label: 'Số lượng',
      data: dataCounts,
      backgroundColor: generateColors(labels.length),
      borderColor: '#fff',
      borderWidth: 2,
    }],
  };
  
  const chartOptions = {
      responsive: true,
      plugins: {
          legend: {
              position: 'top',
          },
      },
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md h-full">
      <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
        <FiPieChart className="mr-2" />
        {title}
      </h3>
      <div className="max-w-[300px] mx-auto">
        <Pie data={chartData} options={chartOptions} />
      </div>
    </div>
  );
};


/* ------------------------------ Main screen ------------------------------- */

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [stats, setStats] = useState({ users: 0, diseases: 0, symptoms: 0 });
  const [usersRaw, setUsersRaw] = useState([]);
  const [diseasesRaw, setDiseasesRaw] = useState([]);
  const [symptomsRaw, setSymptomsRaw] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([apiAdminListUsers(), apiGetDiseases(), apiGetSymptoms()])
      .then(([uRes, dRes, sRes]) => {
        setUsersRaw(toArray(uRes));
        setDiseasesRaw(toArray(dRes));
        setSymptomsRaw(toArray(sRes));
        setStats({
          users: safeCount(uRes),
          diseases: safeCount(dRes),
          symptoms: safeCount(sRes),
        });
      })
      .catch((err) => {
        console.error("Failed to fetch dashboard stats:", err);
        setStats({ users: 0, diseases: 0, symptoms: 0 });
        setUsersRaw([]); setDiseasesRaw([]); setSymptomsRaw([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => { logout(); navigate("/login", { replace: true }); };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Bảng điều khiển</h1>
          <p className="text-gray-500 mt-1">Chào mừng trở lại, {user?.name || user?.email || "Admin"}!</p>
        </div>
        <button onClick={handleLogout} className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-red-500 rounded-lg shadow-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all">
          <FiLogOut /> Đăng xuất
        </button>
      </div>

      {/* Tổng quan */}
      <div>
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Tổng quan hệ thống</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard title="Người dùng" value={stats.users} icon={<FiUsers size={24} />} color="blue" loading={loading} />
          <StatCard title="Bệnh đã cập nhật" value={stats.diseases} icon={<FaStethoscope size={24} />} color="green" loading={loading} />
          <StatCard title="Triệu chứng" value={stats.symptoms} icon={<FaClipboardList size={24} />} color="orange" loading={loading} />
        </div>
      </div>
      
      {/* --- Thống kê Người dùng --- */}
      <div className="border-t pt-8">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Thống kê Người dùng</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2"><GrowthChart title="Tăng trưởng người dùng (6 tháng)" datasetLabel="Người dùng mới" items={usersRaw} color="blue" /></div>
          <div className="lg:col-span-1"><RecentAdditions title="Đăng ký gần đây" items={usersRaw} renderText={(u) => `${u.name || u.full_name || u.username || u.email || "Người dùng"} đã đăng ký.`} /></div>
        </div>
      </div>
      
      {/* --- Thống kê Bệnh --- */}
      <div className="border-t pt-8">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Thống kê Bệnh</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Biểu đồ tròn */}
          <div>
            <CategoryPieChart 
              title="Phân loại Bệnh" 
              items={diseasesRaw} 
              // THAY ĐỔI 'category' cho đúng với key trong object disease của bạn
              categoryKey="category" 
            />
          </div>
          {/* Biểu đồ cột */}
          <div>
            <GrowthChart title="Bệnh được cập nhật (6 tháng)" datasetLabel="Bệnh mới" items={diseasesRaw} color="green" />
          </div>
        </div>
      </div>
      
      {/* --- Thống kê Triệu chứng --- */}
      <div className="border-t pt-8">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Thống kê Triệu chứng</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Biểu đồ tròn */}
          <div>
            <CategoryPieChart 
              title="Phân loại Triệu chứng" 
              items={symptomsRaw}
              // THAY ĐỔI 'group' cho đúng với key trong object symptom của bạn
              categoryKey="group" 
            />
          </div>
          {/* Biểu đồ cột */}
          <div>
             <GrowthChart title="Triệu chứng được cập nhật (6 tháng)" datasetLabel="Triệu chứng mới" items={symptomsRaw} color="orange" />
          </div>
        </div>
      </div>

    </div>
  );
}