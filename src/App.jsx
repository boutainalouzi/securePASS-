import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SecurityProvider } from './context/SecurityContext.jsx';
import Layout from './components/Layout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import SecurityCenterPage from './pages/SecurityCenterPage.jsx';
import AnalyzerPage from './pages/AnalyzerPage.jsx';
import GeneratorPage from './pages/GeneratorPage.jsx';
import AuditPage from './pages/AuditPage.jsx';
import CryptographyPage from './pages/CryptographyPage.jsx';
import TipsPage from './pages/TipsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

export default function App() {
  return (
    <SecurityProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/security-center" element={<SecurityCenterPage />} />
            <Route path="/analyzer" element={<AnalyzerPage />} />
            <Route path="/generator" element={<GeneratorPage />} />
            <Route path="/audit" element={<AuditPage />} />
            <Route path="/cryptography" element={<CryptographyPage />} />
            <Route path="/tips" element={<TipsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </SecurityProvider>
  );
}
