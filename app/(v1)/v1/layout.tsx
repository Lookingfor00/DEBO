import type { ReactNode } from "react";

import { SiteFooterView } from "@/components/layout/site-footer-view";
import { SiteHeaderView } from "@/components/layout/site-header-view";
import { getVisitorSession } from "@/lib/auth0";
import { V1_BASE_PATH } from "@/lib/site-paths";

export default async function V1Layout({ children }: { children: ReactNode }) {
  const session = await getVisitorSession();
  return (
    <>
      <SiteHeaderView
        isAuthenticated={session.isAuthenticated}
        displayName={session.displayName}
        basePath={V1_BASE_PATH}
        switchHref="/"
        switchLabel="Nouveau design"
      />
      <div className="flex-1">{children}</div>
      <SiteFooterView basePath={V1_BASE_PATH} />
    </>
  );
}
