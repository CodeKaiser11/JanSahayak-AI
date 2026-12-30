import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { LanguageProvider } from "./context/LanguageContext";
import AboutPage from "./pages/AboutPage";
import ChatPage from "./pages/ChatPage";
import ChecklistPage from "./pages/ChecklistPage";
import HelpPage from "./pages/HelpPage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import RecommendPage from "./pages/RecommendPage";
import SchemePage from "./pages/SchemesPage";
import ServiceDetailsPage from "./pages/ServiceDetailsPage";
import ServicesPage from "./pages/ServicesPage";
import "./App.css";

export function AppRoutes() {
  return (
    <LanguageProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:serviceId" element={<ServiceDetailsPage />} />
          <Route path="/checklist/:serviceId" element={<ChecklistPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/schemes" element={<SchemePage />} />
          <Route path="/recommend" element={<RecommendPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </LanguageProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
