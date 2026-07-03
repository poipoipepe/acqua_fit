import { useEffect, useState } from "react";
import { api } from "../api.ts";
import type { Aluno, Catraca as TCatraca, AcessoResult } from "@acqua/shared";

export default function Catraca() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [catracas, setCatracas] = useState<TCatraca[]>([]);
  const [matricula, setMatricula] = useState<number | "">("");
  const [numSerie, setNumSerie] = useState("");
  const [result, setResult] = useState<AcessoResult | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api.get<Aluno[]>("/alunos").then(setAlunos);
    api.get<TCatraca[]>("/catracas").then((c) => {
      setCatracas(c);
      if (c[0]) setNumSerie(c[0].Num_serie);
    });
  }, []);

  async function simular() {
    setErro("");
    setResult(null);
    if (matricula === "" || !numSerie) return;
    try {
      const r = await api.post<AcessoResult>("/acesso", {
        matricula: Number(matricula),
        num_serie: numSerie,
      });
      setResult(r);
    } catch (e: any) {
      setErro(e.message);
    }
  }

  return (
    <>
      <h2>🚪 Simulador de Catraca</h2>
      <div className="card">
        <div className="row">
          <div className="field" style={{ flex: 1 }}>
            <label>Aluno</label>
            <select value={matricula} onChange={(e) => setMatricula(e.target.value ? Number(e.target.value) : "")}>
              <option value="">Selecione…</option>
              {alunos.map((a) => (
                <option key={a.Matricula} value={a.Matricula}>
                  #{a.Matricula} — {a.Nome}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Catraca</label>
            <select value={numSerie} onChange={(e) => setNumSerie(e.target.value)}>
              {catracas.map((c) => (
                <option key={c.Num_serie} value={c.Num_serie}>
                  {c.Num_serie} — {c.Modelo}
                </option>
              ))}
            </select>
          </div>
          <button onClick={simular} disabled={matricula === ""} style={{ alignSelf: "flex-end", height: 40 }}>
            Passar na catraca
          </button>
        </div>
        {erro && <p className="error">{erro}</p>}
      </div>

      {result && (
        <div className="card" style={{ borderColor: result.autorizado ? "var(--ok)" : "var(--err)" }}>
          <div className={result.autorizado ? "result-ok" : "result-err"}>
            {result.autorizado ? "✅ ACESSO LIBERADO" : "⛔ ACESSO NEGADO"}
          </div>
          <p style={{ marginBottom: 4 }}>Aluno: <b>{result.aluno}</b></p>
          {!result.autorizado && <p className="error">Motivo: {result.motivo}</p>}
          <p style={{ color: "var(--muted)", fontSize: 13 }}>Registrado em {result.data_acesso}</p>
        </div>
      )}
    </>
  );
}
