// src/router/index.jsx
import { createBrowserRouter } from "react-router-dom";

import Home from "../pages/home";            // Trang AI (mới)
import Landing from "../pages/landing";      // Trang giới thiệu (đã tách)

import Login from "../pages/login";
import Register from "../pages/register";
import Predict from "../pages/predict";
import History from "../pages/history";
import NotFound from "../pages/notfound";

// Admin
import AdminLayout from "../layouts/adminlayout.jsx";
import Dashboard from "../pages/admin/dashboard";
import AdminUsers from "../pages/admin/users";
import Diseases from "../pages/admin/diseases";
import Symptoms from "../pages/admin/symptoms";
import Mapping from "../pages/admin/mapping";
import AdminRoute from "../components/adminroute.jsx";
import Contact from "../pages/Contact";

const router = createBrowserRouter([
  // Public
  { path: "/", element: <Home /> },          // Trang AI
  { path: "/landing", element: <Landing />}, // Trang giới thiệu cũ
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  { path: "/predict", element: <Predict /> },
  { path: "/history", element: <History /> },
  { path: "/contact", element: <Contact /> },
  // Admin
  {
    path: "/admin",
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: "users", element: <AdminUsers /> },
      { path: "diseases", element: <Diseases /> },
      { path: "symptoms", element: <Symptoms /> },
      { path: "mapping", element: <Mapping /> },
    ],
  },

  // 404
  { path: "*", element: <NotFound /> },
]);

export default router;
