// src/main.jsx
import React from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import router from "./router";                  // <— có thể bỏ .jsx
import AuthProvider from "./context/authcontext";
import "./index.css";

const rootEl = document.getElementById("root");
createRoot(rootEl).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>
);
