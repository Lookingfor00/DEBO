import { TrackedAnchor } from "@/components/analytics/tracked-link";

export function V2FooterView() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex w-[min(1160px,90%)] flex-col gap-3 py-6 text-sm md:flex-row md:items-center md:justify-between">
        <p className="font-bold">Debo</p>
        <nav className="flex flex-wrap gap-4 font-bold">
          <TrackedAnchor href="/" ctaId="footer_home" location="footer">
            Accueil
          </TrackedAnchor>
          <TrackedAnchor href="/jobs" ctaId="footer_jobs" location="footer">
            Offres
          </TrackedAnchor>
          <TrackedAnchor href="/alerts" ctaId="footer_alerts" location="footer">
            Alertes
          </TrackedAnchor>
          <TrackedAnchor href="/pay" ctaId="footer_pay" location="footer">
            S’abonner
          </TrackedAnchor>
          <a href="/v1">Ancienne version</a>
        </nav>
        <small className="text-muted-foreground">Solinet</small>
      </div>
    </footer>
  );
}
