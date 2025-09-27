// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Context
import { AuthProvider } from './context/AuthContext';

// Guards
import ProtectedRoute from './components/protectedRoute';
import AdminRoute from './components/adminRoute';

// --- BẮT ĐẦU SỬA ---
// Layouts
import MainLayout from './layouts/MainLayout'; // <-- SỬA: Thêm import cho MainLayout

// Public pages
import Home from './pages/home';
import Login from './pages/login';
import Register from './pages/register';
import Contact from './pages/Contact';

// User pages (require login)
import Predict from './pages/predict';
import History from './pages/history';

// Admin layout + pages (require admin)
import AdminLayout from './layouts/adminlayout';
import AdminDashboard from './pages/admin/dashboard';
import AdminUsers from './pages/admin/users';
import AdminDiseases from './pages/admin/diseases';
import AdminSymptoms from './pages/admin/symptoms';
import AdminMapping from './pages/admin/mapping';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public - SỬA: Bọc Home trong MainLayout */}
          <Route 
            path="/" 
            element={
              <MainLayout>
                <Home />
              </MainLayout>
            } 
          />

          {/* Các trang không cần layout */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* User (đã đăng nhập) - SỬA: Bọc các route được bảo vệ trong MainLayout */}
          <Route
            path="/predict"
            element={
              <MainLayout>
                <ProtectedRoute>
                  <Predict />
                </ProtectedRoute>
              </MainLayout>
            }
          />
          <Route
            path="/history"
            element={
              <MainLayout>
                <ProtectedRoute>
                  <History />
                </ProtectedRoute>
              </MainLayout>
            }
          />

          {/* Admin (role_id === 1) - Phần này giữ nguyên, vì nó dùng AdminLayout riêng */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="diseases" element={<AdminDiseases />} />
            <Route path="symptoms" element={<AdminSymptoms />} />
            <Route path="mapping" element={<AdminMapping />} />

                      {/* Public Routes with MainLayout */}
          <Route path="/" element={<MainLayout><Home /></MainLayout>} />
          <Route path="/contact" element={<MainLayout><Contact /></MainLayout>} /> {/* <-- THÊM DÒNG NÀY */}
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
// --- KẾT THÚC SỬA ---