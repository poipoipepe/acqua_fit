import { Routes, Route, NavLink, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./auth.tsx";
import Login from "./pages/Login.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import Alunos from "./pages/Alunos.tsx";
import Planos from "./pages/Planos.tsx";
import Turmas from "./pages/Turmas.tsx";
import Pagamentos from "./pages/Pagamentos.tsx";
import Exames from "./pages/Exames.tsx";
import Catraca from "./pages/Catraca.tsx";
import Historico from "./pages/Historico.tsx";

function Shell() {
  const { funcionario, logout } = useAuth();
  const nav = useNavigate();
  const links = [
    ["/", "Dashboard"],
    ["/catraca", "Catraca"],
    ["/alunos", "Alunos"],
    ["/planos", "Planos"],
    ["/turmas", "Turmas"],
    ["/pagamentos", "Pagamentos"],
    ["/exames", "Exames"],
    ["/historico", "Histórico"],
  ] as const;

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>🌊 AcquaFit</h1>
        <nav>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/"}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div style={{ marginTop: 24, padding: "0 8px" }}>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>{funcionario?.Nome}</div>
          <button className="ghost" style={{ marginTop: 8, width: "100%" }} onClick={() => { logout(); nav("/login"); }}>
            Sair
          </button>
        </div>
      </aside>
      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/catraca" element={<Catraca />} />
          <Route path="/alunos" element={<Alunos />} />
          <Route path="/planos" element={<Planos />} />
          <Route path="/turmas" element={<Turmas />} />
          <Route path="/pagamentos" element={<Pagamentos />} />
          <Route path="/exames" element={<Exames />} />
          <Route path="/historico" element={<Historico />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  const { funcionario } = useAuth();
  if (!funcionario) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }
  return <Shell />;
}
