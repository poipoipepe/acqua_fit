import { useState } from "react";
import { useAuth } from "../auth.tsx";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("admin@acquafit.com");
  const [senha, setSenha] = useState("admin123");
  const [erro, setErro] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    try {
      await login(email, senha);
    } catch (err: any) {
      setErro(err.message);
    }
  }

  return (
    <div className="login-wrap">
      <form className="card login-card" onSubmit={submit}>
        <h2>🌊 AcquaFit</h2>
        <p style={{ color: "var(--muted)", marginTop: -8 }}>Controle de Acesso</p>
        <div className="field">
          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label>Senha</label>
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} />
        </div>
        {erro && <p className="error">{erro}</p>}
        <button type="submit" style={{ width: "100%" }}>Entrar</button>
      </form>
    </div>
  );
}
