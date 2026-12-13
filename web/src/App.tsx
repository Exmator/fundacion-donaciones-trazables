import { Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { AdminDashboard, LoginForm, PublicDashboard } from './features/dashboards';
import { DonationPage } from './features/donation/DonationPage';

const logo = new URL('./logo.png', import.meta.url).href;

const actividades = [
  ['Acompañamiento emocional', 'Espacios seguros para expresar lo que sienten y crecer en lo socioemocional.'],
  ['Exploración y curiosidad', 'Experiencias para descubrir y aprender desde la primera infancia.'],
  ['Refuerzo escolar y lectura', 'Biblioteca y apoyo con tareas de lunes a jueves, al ritmo de cada niño.'],
];

const aportes = [
  ['Útiles y materiales', 'Para que cada niño tenga lo que necesita en sus talleres.'],
  ['Refrigerio y transporte', 'Para que los niños puedan asistir y compartir un refrigerio.'],
  ['Talleres de exploración', 'Para que todo el grupo descubra y aprenda junto.'],
];

const seccion = { maxWidth: 960, margin: '0 auto', padding: '1rem 1.5rem' };
const rejilla = { display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' };
const tarjeta = { background: '#fff', border: '2px solid #c5e0a8', borderRadius: 20, padding: '1.25rem' };

function Tarjetas({ titulo, datos }: { titulo: string; datos: string[][] }) {
  return (
    <section style={seccion}>
      <h2>{titulo}</h2>
      <div style={rejilla}>
        {datos.map(([nombre, texto]) => (
          <article key={nombre} style={tarjeta}>
            <h3 style={{ marginTop: 0 }}>{nombre}</h3>
            <p style={{ marginBottom: 0 }}>{texto}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function AdminLoginPage() {
  const navigate = useNavigate();
  return <LoginForm onSuccess={() => navigate('/admin')} />;
}

function HomePage() {
  return (
    <>
      <header style={{ textAlign: 'center', padding: '1.5rem 1rem 0' }}>
        <h1 style={{ margin: 0 }}>Fundación Semillas de Amor</h1>
        <p>En La Calera sembramos amor, curiosidad y futuro, niño a niño.</p>
      </header>
      <DonationPage />
      <section style={seccion}>
        <h2>Quiénes somos</h2>
        <p>Somos una entidad sin ánimo de lucro de La Calera, Cundinamarca. Desde 2021 acompañamos la infancia con experiencias que inspiran y fortalecen.</p>
      </section>
      <Tarjetas titulo="Qué hacemos cada semana" datos={actividades} />
      <Tarjetas titulo="En qué se convierte tu aporte" datos={aportes} />
      <footer style={{ background: '#24572b', color: '#fff', textAlign: 'center', padding: '1.5rem', marginTop: '1.5rem' }}>
        <strong>Fundación Semillas de Amor La Calera</strong>
        <p>Vereda Altamar, La Calera</p>
        <p>
          <a style={{ color: '#fff' }} href="https://wa.me/573124541281">WhatsApp 312 4541281</a>
          {' | '}
          <a style={{ color: '#fff' }} href="https://semillasdeamor.com.co/">semillasdeamor.com.co</a>
        </p>
      </footer>
    </>
  );
}

export function App() {
  return (
    <>
      <nav className="nav">
        <img
          src={logo}
          alt="Logo de la Fundación Semillas de Amor"
          style={{ height: 56, background: '#fff', borderRadius: 12, padding: 4 }}
        />
        <strong>Semillas de Amor</strong>
        <NavLink to="/">Donar</NavLink>
        <NavLink to="/transparencia">Transparencia</NavLink>
        <NavLink to="/admin">Administración</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/transparencia" element={<PublicDashboard />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminDashboard loginFallback={<Navigate to="/admin/login" replace />} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
