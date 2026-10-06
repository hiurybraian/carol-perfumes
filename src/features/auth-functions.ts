import { createServerFn } from "@tanstack/react-start";
import { appSession, config, requireAdmin, supabaseRequest } from "@/server/supabase";

const unavailableMessage = "Acesso administrativo indisponível: o banco de dados da loja ainda não foi conectado.";

export const getAuthStatusFn = createServerFn({ method: "GET" }).handler(async () => ({
  ready: Boolean(config() && (process.env["SESSION_SECRET"]?.length ?? 0) >= 32),
}));

export const signInFn = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string }) => ({ email: data.email.trim(), password: data.password }))
  .handler(async ({ data }) => {
    if (!data.email || !data.password) return { ok: false, message: "Informe e-mail e senha." };
    if (!config() || (process.env["SESSION_SECRET"]?.length ?? 0) < 32)
      return { ok: false, message: unavailableMessage };
    const response = await supabaseRequest("/auth/v1/token?grant_type=password", undefined, {
      method: "POST", body: JSON.stringify(data),
    });
    if (!response.ok) return { ok: false, message: "Credenciais inválidas." };
    const result = await response.json() as { access_token: string; refresh_token: string; expires_in: number; user: { id: string } };
    const roleResponse = await supabaseRequest(`/rest/v1/user_roles?user_id=eq.${encodeURIComponent(result.user.id)}&role=eq.admin&select=role`, result.access_token);
    if (!roleResponse.ok || !(await roleResponse.json() as unknown[]).length) return { ok: false, message: "Esta conta não tem acesso administrativo." };
    const session = await appSession();
    await session.update({ accessToken: result.access_token, refreshToken: result.refresh_token, expiresAt: Date.now() + result.expires_in * 1000 });
    return { ok: true, message: "" };
  });

export const signOutFn = createServerFn({ method: "POST" }).handler(async () => {
  const session = await appSession();
  await session.clear();
});

export const getAdminSessionFn = createServerFn({ method: "GET" }).handler(async () => {
  try { return (await requireAdmin()).user; } catch { return null; }
});
