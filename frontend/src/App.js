import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PortalLayout } from "@/components/PortalLayout";
import HomePage from "@/pages/HomePage";
import CatalogPage from "@/pages/CatalogPage";
import NewsPage from "@/pages/NewsPage";
import ContactPage from "@/pages/ContactPage";
import DonationsPage from "@/pages/DonationsPage";

const AppShell = ({ children }) => <PortalLayout>{children}</PortalLayout>;

function App() {
  return (
    <div className="App" data-testid="app-root">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppShell><HomePage /></AppShell>} />
          <Route path="/catalogo" element={<AppShell><CatalogPage /></AppShell>} />
          <Route path="/novedades" element={<AppShell><NewsPage /></AppShell>} />
          <Route path="/donaciones" element={<AppShell><DonationsPage /></AppShell>} />
          <Route path="/contacto" element={<AppShell><ContactPage /></AppShell>} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
