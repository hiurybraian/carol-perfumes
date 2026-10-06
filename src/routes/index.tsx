import { createFileRoute } from "@tanstack/react-router";
import { Storefront } from "@/features/store/storefront";
import { getPublicCatalogFn } from "@/features/catalog-functions";

// No head() here: the home route inherits title/description/og/twitter from
// __root.tsx, and ships no og:image so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  loader: () => getPublicCatalogFn(),
  component: Index,
});

function Index() {
  const catalog = Route.useLoaderData();
  return <Storefront products={catalog.products} demo={catalog.demo} unavailable={catalog.unavailable} whatsapp={catalog.whatsapp} />;
}
