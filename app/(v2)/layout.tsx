import type { ReactNode } from "react";

import { V2FooterView } from "@/components/v2/v2-footer-view";
import { V2HeaderView } from "@/components/v2/v2-header-view";
import { getVisitorSession } from "@/lib/auth0";

export default async function V2Layout({ children }: { children: ReactNode }) {
  const session = await getVisitorSession();
  return (
    <div
      data-theme="v2"
      className="flex min-h-svh flex-col bg-background font-sans text-foreground"
    >
      <V2HeaderView
        isAuthenticated={session.isAuthenticated}
        displayName={session.displayName}
      />
      <div className="flex-1">{children}</div>
      <V2FooterView />
    </div>
  );
}
