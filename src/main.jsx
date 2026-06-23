import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/app.css";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { DataProvider } from "./context/DataContext";
import { AppProvider } from "./context/AppContext";

// Register service worker for PWA / offline
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const base = import.meta.env.BASE_URL || "/";
    navigator.serviceWorker.register(base + "sw.js").catch(() => {});
  });
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <DataProvider>
        <AppProvider>
          <App />
        </AppProvider>
      </DataProvider>
    </AuthProvider>
  </React.StrictMode>
);
