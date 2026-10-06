import { useSession } from "@tanstack/react-start/server";

type SessionData = {
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number;
};

export function config() {
  const url = process.env["SUPABASE_URL"]?.replace(/\/$/, "");
  const key = process.env["SUPABASE_ANON_KEY"];
  if (!url || !key) return null;
  return { url, key };
}

export function appSession() {
  const secret = process.env["SESSION_SECRET"];
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET não configurado");
  return useSession<SessionData>({
    name: "carolaine-viana-session",
    password: secret,
    cookie: { httpOnly: true, sameSite: "lax", secure: process.env["NODE_ENV"] === "production" },
  });
}

export async function supabaseRequest(path: string, token?: string, init?: RequestInit) {
  const settings = config();
  if (!settings) throw new Error("Banco de dados não configurado");
  return fetch(`${settings.url}${path}`, {
    ...init,
    headers: {
      apikey: settings.key,
      Authorization: `Bearer ${token ?? settings.key}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
}

export async function requireAdmin() {
  const session = await appSession();
  let { accessToken, refreshToken, expiresAt } = session.data;
  if (!accessToken) throw new Error("Acesso não autorizado");
  if ((expiresAt ?? 0) <= Date.now() + 30_000) {
    if (!refreshToken) throw new Error("Sessão expirada");
    const response = await supabaseRequest("/auth/v1/token?grant_type=refresh_token", undefined, {
      method: "POST", body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!response.ok) { await session.clear(); throw new Error("Sessão expirada"); }
    const next = await response.json() as { access_token: string; refresh_token: string; expires_in: number };
    accessToken = next.access_token;
    refreshToken = next.refresh_token;
    expiresAt = Date.now() + next.expires_in * 1000;
    await session.update({ accessToken, refreshToken, expiresAt });
  }
  const userResponse = await supabaseRequest("/auth/v1/user", accessToken);
  if (!userResponse.ok) throw new Error("Sessão inválida");
  const user = await userResponse.json() as { id: string; email?: string };
  const roleResponse = await supabaseRequest(`/rest/v1/user_roles?user_id=eq.${encodeURIComponent(user.id)}&role=eq.admin&select=role`, accessToken);
  if (!roleResponse.ok || !(await roleResponse.json() as unknown[]).length) throw new Error("Acesso restrito à administradora");
  return { token: accessToken, user: { id: user.id, email: user.email ?? "" } };
}
