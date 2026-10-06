import { createServerFn } from "@tanstack/react-start";
import {
  clearAuthCookies,
  config,
  requireAdmin,
  setAuthCookies,
  supabaseRequest,
} from "@/server/supabase";

const unavailableMessage =
  "Acesso administrativo indisponível: o banco de dados da loja ainda não foi conectado.";

export const getAuthStatusFn = createServerFn({ method: "GET" }).handler(async () => ({
  ready: Boolean(config()),
}));

export const signUpFn = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string }) => ({
    email: data.email.trim(),
    password: data.password,
  }))
  .handler(async ({ data }) => {
    if (!config()) return { ok: false, message: unavailableMessage };
    if (!data.email || data.password.length < 8)
      return { ok: false, message: "Informe um e-mail e uma senha com pelo menos 8 caracteres." };
    const response = await supabaseRequest("/auth/v1/signup", undefined, {
      method: "POST",
      body: JSON.stringify(data),
    });
    if (!response.ok)
      return { ok: false, message: "Não foi possível criar o acesso. Confira o e-mail e a senha." };
    return {
      ok: true,
      message:
        "Confira seu e-mail para confirmar a conta. O painel será liberado após a confirmação e a atribuição do acesso administrativo.",
    };
  });

export const signInFn = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string }) => ({
    email: data.email.trim(),
    password: data.password,
  }))
  .handler(async ({ data }) => {
    if (!data.email || !data.password) return { ok: false, message: "Informe e-mail e senha." };
    if (!config()) return { ok: false, message: unavailableMessage };
    const response = await supabaseRequest("/auth/v1/token?grant_type=password", undefined, {
      method: "POST",
      body: JSON.stringify(data),
    });
    if (!response.ok) return { ok: false, message: "Credenciais inválidas." };
    const result = (await response.json()) as {
      access_token: string;
      refresh_token: string;
      expires_in: number;
      user: { id: string };
    };
    const roleResponse = await supabaseRequest(
      `/rest/v1/user_roles?user_id=eq.${encodeURIComponent(result.user.id)}&role=eq.admin&select=role`,
      result.access_token,
    );
    if (!roleResponse.ok || !((await roleResponse.json()) as unknown[]).length)
      return { ok: false, message: "Esta conta não tem acesso administrativo." };
    setAuthCookies(result.access_token, result.refresh_token, result.expires_in);
    return { ok: true, message: "" };
  });

export const signOutFn = createServerFn({ method: "POST" }).handler(async () => {
  clearAuthCookies();
});

export const getAdminSessionFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return (await requireAdmin()).user;
  } catch {
    return null;
  }
});
