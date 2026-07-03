import { createContext, useContext, useState, type ReactNode } from "react";
import { api } from "./api.ts";
import type { LoginResponse, Funcionario } from "@acqua/shared";

interface AuthCtx {
  funcionario: Funcionario | null;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [funcionario, setFunc] = useState<Funcionario | null>(() => {
    const raw = localStorage.getItem("funcionario");
    return raw ? JSON.parse(raw) : null;
  });

  async function login(email: string, senha: string) {
    const res = await api.post<LoginResponse>("/auth/login", { email, senha });
    localStorage.setItem("token", res.token);
    localStorage.setItem("funcionario", JSON.stringify(res.funcionario));
    setFunc(res.funcionario);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("funcionario");
    setFunc(null);
  }

  return <Ctx.Provider value={{ funcionario, login, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
