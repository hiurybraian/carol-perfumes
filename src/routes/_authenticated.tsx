import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getAdminSessionFn } from "@/features/auth-functions";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    const user = await getAdminSessionFn();
    if (!user) throw redirect({ to: "/entrar" });
    return { user };
  },
  component: Outlet,
});
