import { TrackedAnchor } from "@/components/analytics/tracked-link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type V2HeaderViewProps = {
  isAuthenticated: boolean;
  displayName: string | null;
};

function DeboMark() {
  return (
    <svg viewBox="0 0 40 40" className="size-9" aria-hidden>
      <path fill="#006654" d="M2 4h17a16 16 0 0 1 0 32H2V24h15a5 5 0 0 0 0-10H2Z" />
      <circle fill="#ffac19" cx="7" cy="19" r="5" />
    </svg>
  );
}

export function V2HeaderView({
  isAuthenticated,
  displayName,
}: V2HeaderViewProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex w-[min(1160px,90%)] items-center justify-between gap-3 py-3">
        <TrackedAnchor
          href="/"
          ctaId="nav_logo"
          location="header"
          eventName="nav_click"
          className="flex items-center gap-2 font-heading text-lg font-bold text-foreground no-underline"
        >
          <DeboMark />
          Debo
        </TrackedAnchor>
        <nav className="hidden items-center gap-5 md:flex">
          <TrackedAnchor
            href="/"
            ctaId="nav_home"
            location="header"
            eventName="nav_click"
            className="text-sm font-bold"
          >
            Accueil
          </TrackedAnchor>
          <TrackedAnchor
            href="/jobs"
            ctaId="nav_jobs"
            location="header"
            eventName="nav_click"
            className="text-sm font-bold"
          >
            Offres
          </TrackedAnchor>
          <TrackedAnchor
            href="/alerts"
            ctaId="nav_alerts"
            location="header"
            eventName="nav_click"
            className="text-sm font-bold"
          >
            Alertes
          </TrackedAnchor>
          {isAuthenticated ? (
            <TrackedAnchor
              href="/favorites"
              ctaId="nav_favorites"
              location="header"
              eventName="nav_click"
              className="text-sm font-bold"
            >
              Favoris
            </TrackedAnchor>
          ) : null}
        </nav>
        <div className="flex items-center gap-2">
          <a href="/v1" className="hidden text-xs font-bold text-muted-foreground md:inline">
            Ancienne version
          </a>
          {isAuthenticated ? (
            <a
              href="/auth/logout"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              {displayName ?? "Compte"}
            </a>
          ) : (
            <a
              href="/auth/login"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Connexion
            </a>
          )}
          <TrackedAnchor
            href="/pay"
            ctaId="nav_pay"
            location="header"
            eventName="nav_click"
            className={cn(buttonVariants({ size: "sm" }), "bg-[#ffba38] text-foreground hover:bg-[#ffba38]/90")}
          >
            S’abonner
          </TrackedAnchor>
        </div>
      </div>
    </header>
  );
}
