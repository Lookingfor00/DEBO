import { MenuIcon } from "lucide-react";

import { TrackedAnchor } from "@/components/analytics/tracked-link";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { withPrefix } from "@/lib/site-paths";

export type SiteHeaderViewProps = {
  isAuthenticated: boolean;
  displayName: string | null;
  basePath?: string;
  switchHref?: string | null;
  switchLabel?: string | null;
};

function NavLinks({
  isAuthenticated,
  basePath,
}: {
  isAuthenticated: boolean;
  basePath: string;
}) {
  return (
    <>
      <TrackedAnchor
        href={withPrefix(basePath, "/")}
        ctaId="nav_home"
        location="header"
        eventName="nav_click"
        className="text-sm font-medium text-primary-foreground"
      >
        Accueil
      </TrackedAnchor>
      <TrackedAnchor
        href={withPrefix(basePath, "/jobs")}
        ctaId="nav_jobs"
        location="header"
        eventName="nav_click"
        className="text-sm font-medium text-primary-foreground"
      >
        Offres
      </TrackedAnchor>
      {isAuthenticated ? (
        <TrackedAnchor
          href={withPrefix(basePath, "/favorites")}
          ctaId="nav_favorites"
          location="header"
          eventName="nav_click"
          className="text-sm font-medium text-primary-foreground"
        >
          Favoris
        </TrackedAnchor>
      ) : null}
      <TrackedAnchor
        href={withPrefix(basePath, "/alerts")}
        ctaId="nav_alerts"
        location="header"
        eventName="nav_click"
        className="text-sm font-medium text-primary-foreground"
      >
        Alertes
      </TrackedAnchor>
      <TrackedAnchor
        href={withPrefix(basePath, "/pay")}
        ctaId="nav_pay"
        location="header"
        eventName="nav_click"
        className="text-sm font-medium text-primary-foreground"
      >
        Payer
      </TrackedAnchor>
    </>
  );
}

function AuthControl({
  isAuthenticated,
  displayName,
}: SiteHeaderViewProps) {
  if (isAuthenticated) {
    return (
      <p className="flex items-center gap-3 text-sm text-primary-foreground">
        <span>{displayName}</span>
        <a
          href="/auth/logout"
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          Déconnexion
        </a>
      </p>
    );
  }
  return (
    <a
      href="/auth/login"
      className={buttonVariants({ variant: "secondary", size: "sm" })}
    >
      Connexion
    </a>
  );
}

export function SiteHeaderView({
  isAuthenticated,
  displayName,
  basePath = "",
  switchHref = null,
  switchLabel = null,
}: SiteHeaderViewProps) {
  return (
    <header className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-2">
        <TrackedAnchor
          href={withPrefix(basePath, "/")}
          ctaId="nav_logo"
          location="header"
          eventName="nav_click"
          className="flex items-center gap-2"
        >
          <img src="/logowhite.png" alt="" className="size-10" />
          <span className="font-heading text-xl font-medium">Debo</span>
        </TrackedAnchor>
        <nav className="hidden items-center gap-6 md:flex">
          <NavLinks isAuthenticated={isAuthenticated} basePath={basePath} />
          {switchHref && switchLabel ? (
            <a href={switchHref} className="text-sm font-medium underline">
              {switchLabel}
            </a>
          ) : null}
          <AuthControl
            isAuthenticated={isAuthenticated}
            displayName={displayName}
          />
        </nav>
        <Sheet>
          <SheetTrigger
            render={
              <Button
                variant="secondary"
                size="icon"
                className="md:hidden"
                aria-label="Menu"
              />
            }
          >
            <MenuIcon />
          </SheetTrigger>
          <SheetContent side="right" className="bg-primary text-primary-foreground">
            <SheetHeader>
              <SheetTitle className="text-primary-foreground">Menu</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-4 px-4">
              <NavLinks isAuthenticated={isAuthenticated} basePath={basePath} />
              {switchHref && switchLabel ? (
                <a href={switchHref} className="text-sm font-medium underline">
                  {switchLabel}
                </a>
              ) : null}
              <AuthControl
                isAuthenticated={isAuthenticated}
                displayName={displayName}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
