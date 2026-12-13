import { FavoritesView } from "@/components/favorites/favorites-view";
import { loadFavoritesPage } from "@/hooks/pages/load-favorites-page";
import { getVisitorSession } from "@/lib/auth0";
import { prefixJobListItems, V1_BASE_PATH } from "@/lib/site-paths";

export const dynamic = "force-dynamic";

export default async function V1FavoritesPage() {
  const session = await getVisitorSession();
  const state = await loadFavoritesPage(session.sub);
  return (
    <FavoritesView
      isAuthenticated={session.isAuthenticated}
      items={prefixJobListItems(state.data.items, V1_BASE_PATH)}
      isError={state.isError}
      error={state.error}
      basePath={V1_BASE_PATH}
    />
  );
}
