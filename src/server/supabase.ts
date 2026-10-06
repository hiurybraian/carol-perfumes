import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";

const accessCookie = "cv-supabase-access";
const refreshCookie = "cv-supabase-refresh";
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env["NODE_ENV"] === "production",
  path: "/",
};

export function config() {
  const url = (process.env["SUPABASE_URL"] ?? import.meta.env["VITE_SUPABASE_URL"])?.replace(
    /\/$/,
    "",
  );
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] ??
    process.env["SUPABASE_ANON_KEY"] ??
    import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ??
    import.meta.env["VITE_SUPABASE_ANON_KEY"];
  if (!url || !key) return null;
  return { url, key };
}

export function setAuthCookies(accessToken: string, refreshToken: string, expiresIn: number) {
  setCookie(accessCookie, accessToken, { ...cookieOptions, maxAge: expiresIn });
  setCookie(refreshCookie, refreshToken, { ...cookieOptions, maxAge: 60 * 60 * 24 * 30 });
}

export function clearAuthCookies() {
  deleteCookie(accessCookie, cookieOptions);
  deleteCookie(refreshCookie, cookieOptions);
}

export async function supabaseRequest(path: string, token?: string, init?: RequestInit) {
  const settings = config();
  if (!settings) throw new Error("Banco de dados não configurado");
  const authorization = token
    ? `Bearer ${token}`
    : settings.key.startsWith("sb_publishable_")
      ? undefined
      : `Bearer ${settings.key}`;
  return fetch(`${settings.url}${path}`, {
    ...init,
    headers: {
      apikey: settings.key,
      ...(authorization ? { Authorization: authorization } : {}),
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
}

export async function requireAdmin() {
  let accessToken = getCookie(accessCookie);
  const refreshToken = getCookie(refreshCookie);
  if (!accessToken && !refreshToken) throw new Error("Acesso não autorizado");
  let userResponse = accessToken ? await supabaseRequest("/auth/v1/user", accessToken) : null;
  if (!userResponse?.ok) {
    if (!refreshToken) {
      clearAuthCookies();
      throw new Error("Sessão expirada");
    }
    const response = await supabaseRequest("/auth/v1/token?grant_type=refresh_token", undefined, {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!response.ok) {
      clearAuthCookies();
      throw new Error("Sessão expirada");
    }
    const next = (await response.json()) as {
      access_token: string;
      refresh_token: string;
      expires_in: number;
    };
    accessToken = next.access_token;
    setAuthCookies(next.access_token, next.refresh_token, next.expires_in);
    userResponse = await supabaseRequest("/auth/v1/user", accessToken);
  }
  if (!userResponse.ok) throw new Error("Sessão inválida");
  const user = (await userResponse.json()) as { id: string; email?: string };
  const roleResponse = await supabaseRequest(
    `/rest/v1/user_roles?user_id=eq.${encodeURIComponent(user.id)}&role=eq.admin&select=role`,
    accessToken,
  );
  if (!roleResponse.ok || !((await roleResponse.json()) as unknown[]).length)
    throw new Error("Acesso restrito à administradora");
  return { token: accessToken, user: { id: user.id, email: user.email ?? "" } };
}
