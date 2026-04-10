import "@/App.css";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PortalLayout } from "@/components/PortalLayout";
import HomePage from "@/pages/HomePage";
import CatalogPage from "@/pages/CatalogPage";
import NewsPage from "@/pages/NewsPage";
import ContactPage from "@/pages/ContactPage";
import DonationsPage from "@/pages/DonationsPage";
import AdminLoginPage from "@/pages/AdminLoginPage";
import AdminDashboardPage from "@/pages/AdminDashboardPage";
import { useAuth } from "@/context/AuthContext";
import ChristianResourcesPage from "@/pages/ChristianResourcesPage";

const AppShell = ({ children }) => <PortalLayout>{children}</PortalLayout>;

const AdminGuard = ({ children }) => {
  const { adminSession } = useAuth();
  if (!adminSession?.token) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
};

function App() {
  return (
    <div className="App" data-testid="app-root">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppShell><HomePage /></AppShell>} />
          <Route path="/catalogo" element={<AppShell><CatalogPage /></AppShell>} />
          <Route path="/novedades" element={<AppShell><NewsPage /></AppShell>} />
          <Route path="/donaciones" element={<AppShell><DonationsPage /></AppShell>} />
          <Route path="/iglesias-cristianas" element={<AppShell><ChristianResourcesPage /></AppShell>} />
          <Route path="/contacto" element={<AppShell><ContactPage /></AppShell>} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminGuard><AdminDashboardPage /></AdminGuard>} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
