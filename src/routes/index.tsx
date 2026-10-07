import { createFileRoute } from "@tanstack/react-router";
import { Storefront } from "@/features/store/storefront";
import { getPublicCatalogFn } from "@/features/catalog-functions";
import { getAdminSessionFn } from "@/features/auth-functions";

// No head() here: the home route inherits title/description/og/twitter from
// __root.tsx, and ships no og:image so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  loader: async () => {
    const [catalog, admin] = await Promise.all([getPublicCatalogFn(), getAdminSessionFn()]);
    return { ...catalog, isAdmin: Boolean(admin) };
  },
  component: Index,
});

function Index() {
  const catalog = Route.useLoaderData();
  return (
    <Storefront
      products={catalog.products}
      demo={catalog.demo}
      unavailable={catalog.unavailable}
      whatsapp={catalog.whatsapp}
      isAdmin={catalog.isAdmin}
    />
  );
}
