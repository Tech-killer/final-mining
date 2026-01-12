import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import SignUpPage from './pages/public/SignUpPage';
import CompanyDashboard from './pages/company/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import ProfessorDashboard from './pages/professor/Dashboard';
import RecipientDashboard from './pages/recipient/Dashboard';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />

        {/* Protected Dashboard Routes - In a real app, these would be wrapped in auth guards */}
        <Route path="/dashboard/company/*" element={<CompanyDashboard />} />
        <Route path="/dashboard/admin/*" element={<AdminDashboard />} />
        <Route path="/dashboard/professor/*" element={<ProfessorDashboard />} />
        <Route path="/dashboard/recipient/*" element={<RecipientDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
