import { Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { AdminDashboard, LoginForm, PublicDashboard } from './features/dashboards';
import { DonationPage } from './features/donation/DonationPage';

function AdminLoginPage() {
  const navigate = useNavigate();
  return <LoginForm onSuccess={() => navigate('/admin')} />;
}

export function App() {
  return (
    <>
      <nav className="nav">
        <strong>DonaClaro</strong>
        <NavLink to="/">Donar</NavLink>
        <NavLink to="/transparencia">Transparencia</NavLink>
        <NavLink to="/admin">Administración</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<DonationPage />} />
        <Route path="/transparencia" element={<PublicDashboard />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminDashboard loginFallback={<Navigate to="/admin/login" replace />} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
