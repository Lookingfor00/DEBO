import { TrackedAnchor } from "@/components/analytics/tracked-link";
import { buttonVariants } from "@/components/ui/button";
import { V2JobCardView } from "@/components/v2/v2-job-card-view";
import type { JobListItemVm } from "@/lib/mappers/map-job-list";
import type { PayPlanVm } from "@/lib/mappers/map-pay-page";
import { cn } from "@/lib/utils";

export type V2LandingViewProps = {
  latestJobs: JobListItemVm[];
  plans: PayPlanVm[];
  formspreeUrl: string;
};

function formatXof(amount: number): string {
  return `${amount.toLocaleString("fr-FR")} F CFA`;
}

export function V2LandingView({
  latestJobs,
  plans,
  formspreeUrl,
}: V2LandingViewProps) {
  const featuredPlan = plans[0];
  return (
    <main>
      <section className="bg-primary py-16 text-primary-foreground md:py-24">
        <div className="mx-auto w-[min(1160px,90%)]">
          <p className="text-sm font-bold">Offres d’emploi</p>
          <h1 className="font-heading mt-3 max-w-2xl text-4xl font-bold md:text-5xl">
            Votre prochain emploi <span className="text-[#ffba38]">au Mali.</span>
          </h1>
          <p className="mt-4 max-w-xl text-primary-foreground/90">
            Cherchez gratuitement parmi les offres de plusieurs sites. Avec
            Premium, recevez les nouvelles offres qui vous intéressent.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <TrackedAnchor
              href="/jobs"
              ctaId="landing_hero_jobs"
              location="landing_hero"
              className={cn(buttonVariants({ size: "lg", variant: "secondary" }))}
            >
              Voir les offres
            </TrackedAnchor>
            <TrackedAnchor
              href="/alerts"
              ctaId="landing_hero_alerts"
              location="landing_hero"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "border-primary-foreground/40 bg-transparent text-primary-foreground",
              )}
            >
              Activer les alertes
            </TrackedAnchor>
          </div>
          <p className="mt-4 text-sm text-primary-foreground/80">
            Mise à jour quotidienne vers 11 h à Bamako
          </p>
        </div>
      </section>

      <section className="bg-card py-16">
        <div className="mx-auto w-[min(1160px,90%)]">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-heading text-2xl font-bold">Dernières offres</h2>
            <TrackedAnchor href="/jobs" ctaId="landing_all_jobs" location="landing">
              Toutes les offres
            </TrackedAnchor>
          </div>
          {latestJobs.length === 0 ? (
            <p className="mt-6 text-muted-foreground">Aucune offre pour le moment.</p>
          ) : (
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {latestJobs.map((job) => (
                <li key={job.id}>
                  <V2JobCardView job={job} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="bg-[#102f2e] py-16 text-white">
        <div className="mx-auto w-[min(1160px,90%)]">
          <h2 className="font-heading text-2xl font-bold">
            Une recherche, plusieurs sites.
          </h2>
          <p className="mt-2 max-w-2xl text-white/80">
            Les annonces sont dispersées et les délais parfois courts. Debo les
            rassemble chaque jour et vous renvoie à la source pour postuler.
          </p>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            <li className="rounded-[18px] border border-white/10 p-5">
              <b>01</b>
              <h3 className="mt-2 font-heading text-lg font-bold">
                Explorez gratuitement
              </h3>
              <p className="mt-1 text-white/80">Filtrez par ville ou entreprise.</p>
              <TrackedAnchor href="/jobs" ctaId="landing_step1" location="landing" className="mt-3 inline-block">
                Voir les offres →
              </TrackedAnchor>
            </li>
            <li className="rounded-[18px] border border-white/10 p-5">
              <b>02</b>
              <h3 className="mt-2 font-heading text-lg font-bold">Passez à Premium</h3>
              <p className="mt-1 text-white/80">Créditez votre solde par mobile money.</p>
              <TrackedAnchor href="/pay" ctaId="landing_step2" location="landing" className="mt-3 inline-block">
                S’abonner →
              </TrackedAnchor>
            </li>
            <li className="rounded-[18px] border border-white/10 p-5">
              <b>03</b>
              <h3 className="mt-2 font-heading text-lg font-bold">
                Choisissez vos alertes
              </h3>
              <p className="mt-1 text-white/80">
                Recevez les nouveautés dans votre navigateur.
              </p>
              <TrackedAnchor href="/alerts" ctaId="landing_step3" location="landing" className="mt-3 inline-block">
                Activer les alertes →
              </TrackedAnchor>
            </li>
          </ol>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto grid w-[min(1160px,90%)] gap-6 md:grid-cols-2">
          <div className="rounded-[18px] border border-border bg-card p-6">
            <h3 className="font-heading text-xl font-bold">Accès gratuit</h3>
            <p className="mt-2 text-3xl font-bold">0 F CFA</p>
            <p className="mt-2 text-muted-foreground">
              Catalogue complet, liens d’origine et favoris avec un compte.
            </p>
            <TrackedAnchor
              href="/jobs"
              ctaId="landing_free"
              location="landing"
              className={cn(buttonVariants(), "mt-4")}
            >
              Voir les offres
            </TrackedAnchor>
          </div>
          <div className="rounded-[18px] border border-border bg-secondary p-6">
            <h3 className="font-heading text-xl font-bold">
              {featuredPlan?.displayName ?? "Premium"}
            </h3>
            <p className="mt-2 text-3xl font-bold">
              {featuredPlan ? formatXof(featuredPlan.priceXof) : "—"}{" "}
              <small className="text-base font-normal">
                / {featuredPlan?.durationDays ?? 30} jours
              </small>
            </p>
            <p className="mt-2 text-muted-foreground">
              Alertes personnalisées sur le navigateur et dans Mes alertes.
            </p>
            <TrackedAnchor
              href="/pay"
              ctaId="landing_premium"
              location="landing"
              className={cn(buttonVariants(), "mt-4 bg-[#ffba38] text-foreground hover:bg-[#ffba38]/90")}
            >
              S’abonner
            </TrackedAnchor>
          </div>
        </div>
      </section>

      <section id="contact" className="bg-card py-16">
        <div className="mx-auto grid w-[min(1160px,90%)] gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-heading text-2xl font-bold">L’équipe Debo</h2>
            <p className="mt-2 max-w-md text-muted-foreground">
              Nous réunissons les annonces d’emploi au Mali pour simplifier vos
              recherches, sur place ou à distance.
            </p>
          </div>
          <form action={formspreeUrl} method="post" className="flex flex-col gap-3">
            <h2 className="font-heading text-2xl font-bold">Contactez-nous</h2>
            <label className="text-sm font-bold">
              Nom
              <input
                name="name"
                required
                className="mt-1 w-full rounded-[11px] border border-input px-3 py-3"
              />
            </label>
            <label className="text-sm font-bold">
              Adresse e-mail
              <input
                type="email"
                name="email"
                required
                className="mt-1 w-full rounded-[11px] border border-input px-3 py-3"
              />
            </label>
            <label className="text-sm font-bold">
              Message
              <textarea
                name="message"
                required
                rows={4}
                className="mt-1 w-full rounded-[11px] border border-input px-3 py-3"
              />
            </label>
            <button type="submit" className={cn(buttonVariants(), "w-fit")}>
              Envoyer
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
