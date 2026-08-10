import { Code2, Globe, MonitorSmartphone, Rocket, Search, ShieldCheck, ShoppingCart, Sparkles, Wrench, Smartphone, Laptop, Server, MessageSquare, ExternalLink } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import { resolveLocale } from "@/lib/server";
import { buildMetadata } from "@/lib/seo";
import { getSetting, type ServicesMediaItem, type TechStackItem } from "@/lib/settings";
import { ProjectRequestForm } from "@/components/store/project-request-form";
import { Reveal } from "@/components/motion/primitives";
import type { Dictionary } from "@/lib/i18n";

export async function generateMetadata() {
  return buildMetadata({
    title: "Software Development Services — Websites, Mobile & Desktop Apps",
    description:
      "Professional software development in any programming language. Modern websites, smartphone apps, desktop software and e-commerce platforms — free quote within 24 hours.",
    path: "/services",
  });
}

type Service = { icon: LucideIcon; title: string; text: string };

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ locale?: string }> }) {
  const sp = await searchParams;
  const dict: Dictionary = await getDictionary(resolveLocale(sp.locale));
  const d = dict.development;

  const mediaSettings = await getSetting<{ enabled: boolean; items: ServicesMediaItem[] }>("servicesMedia");
  const portfolioItems = mediaSettings.enabled
    ? (mediaSettings.items ?? []).filter((m) => m.isActive && m.url).sort((a, b) => a.sortOrder - b.sortOrder)
    : [];

  const techSettings = await getSetting<{ enabled: boolean; items: TechStackItem[] }>("techStack");
  const techItems = techSettings.enabled
    ? (techSettings.items ?? []).filter((t) => t.isActive && t.image).sort((a, b) => a.sortOrder - b.sortOrder)
    : [];

  const services: Service[] = [
    { icon: Globe, title: d.serviceWebTitle, text: d.serviceWebText },
    { icon: Smartphone, title: d.serviceMobileTitle, text: d.serviceMobileText },
    { icon: MonitorSmartphone, title: d.serviceDesktopTitle, text: d.serviceDesktopText },
    { icon: ShoppingCart, title: d.serviceEcommerceTitle, text: d.serviceEcommerceText },
    { icon: Sparkles, title: d.serviceUiuxTitle, text: d.serviceUiuxText },
    { icon: Wrench, title: d.serviceSupportTitle, text: d.serviceSupportText },
  ];

  const languages = [
    { icon: Globe, text: d.langWeb },
    { icon: Smartphone, text: d.langMobile },
    { icon: Laptop, text: d.langDesktop },
    { icon: Server, text: d.langBackend },
  ];

  const steps = [
    { icon: MessageSquare, title: d.step1Title, text: d.step1Text },
    { icon: Search, title: d.step2Title, text: d.step2Text },
    { icon: Code2, title: d.step3Title, text: d.step3Text },
    { icon: Rocket, title: d.step4Title, text: d.step4Text },
  ];

  const faqs = [
    { q: d.faq1q, a: d.faq1a },
    { q: d.faq2q, a: d.faq2a },
    { q: d.faq3q, a: d.faq3a },
    { q: d.faq4q, a: d.faq4a },
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/15 via-background to-accent/15" />
        <div className="absolute -left-32 top-0 -z-10 h-96 w-96 rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-accent/20 blur-[120px]" />
        <div className="container-tight py-16 text-center lg:py-24">
          <Reveal>
            <span className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border bg-background/60 px-4 py-1.5 text-xs font-semibold backdrop-blur">
              <Code2 className="h-3.5 w-3.5 text-primary" />
              {d.badge}
            </span>
            <h1 className="mx-auto max-w-3xl font-heading text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl">
              {d.title}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg">{d.subtitle}</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a href="#request">
                <span className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-lg transition-transform hover:-translate-y-0.5">
                  {d.cta}
                </span>
              </a>
              <a href="#services">
                <span className="inline-flex items-center gap-2 rounded-xl border px-6 py-3 font-semibold transition-colors hover:bg-muted">
                  {d.ctaSecondary}
                </span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="container-tight py-16">
        <Reveal className="mb-10 text-center">
          <h2 className="font-heading text-3xl font-bold tracking-tight">{d.servicesTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">{d.servicesSubtitle}</p>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => {
            const Icon = s.icon;
            return (
              <Reveal key={i} delay={i * 0.05}>
                <div className="group h-full rounded-2xl border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-xl">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 text-primary transition-transform group-hover:scale-110">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-heading text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Portfolio / example projects */}
      {portfolioItems.length > 0 && (
        <section id="portfolio" className="bg-muted/40 py-16">
          <div className="container-tight">
            <Reveal className="mb-10 text-center">
              <h2 className="font-heading text-3xl font-bold tracking-tight">{d.portfolioTitle}</h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">{d.portfolioSubtitle}</p>
            </Reveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {portfolioItems.map((m, i) => {
                const isLink = m.type === "image" && Boolean(m.link);
                const card = (
                  <figure className="group relative overflow-hidden rounded-2xl border bg-card shadow-soft">
                    {m.type === "video" ? (
                      // eslint-disable-next-line jsx-a11y/media-has-caption
                      <video
                        src={m.url}
                        controls
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        className="aspect-video w-full bg-black object-cover"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.url}
                        alt={m.title}
                        loading="lazy"
                        className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    {isLink && (
                      <span className="pointer-events-none absolute right-3 top-3 inline-flex translate-y-1 items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                        {d.portfolioLink}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-12 text-white">
                      <p className="font-heading font-bold">{m.title}</p>
                      {m.caption && <p className="mt-0.5 text-xs text-white/75">{m.caption}</p>}
                    </figcaption>
                  </figure>
                );
                return (
                  <Reveal key={m.id} delay={i * 0.05}>
                    {isLink ? (
                      <a href={m.link} target="_blank" rel="noopener noreferrer" aria-label={m.title} className="block">
                        {card}
                      </a>
                    ) : (
                      card
                    )}
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Languages */}
      <section className="bg-muted/40 py-16">
        <div className="container-tight">
          <Reveal className="mb-10 text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight">{d.langTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">{d.langSubtitle}</p>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {languages.map((l, i) => {
              const Icon = l.icon;
              return (
                <Reveal key={i} delay={i * 0.05}>
                  <div className="flex h-full items-start gap-4 rounded-2xl border bg-background p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="text-sm text-muted-foreground">{l.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <Reveal className="mt-6 text-center">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
              <Sparkles className="h-4 w-4" />
              {d.langOther}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Tech stack */}
      {techItems.length > 0 && (
        <section id="tech-stack" className="container-tight py-16">
          <Reveal className="mb-10 text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight">{d.techTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">{d.techSubtitle}</p>
          </Reveal>
          <Reveal>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              {techItems.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center gap-2.5 rounded-2xl border bg-card px-4 py-3 shadow-soft transition-transform hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.image} alt={t.name} loading="lazy" className="h-8 w-8 object-contain" />
                  <span className="text-sm font-semibold">{t.name}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* Process */}
      <section className="container-tight py-16">
        <Reveal className="mb-10 text-center">
          <h2 className="font-heading text-3xl font-bold tracking-tight">{d.processTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">{d.processSubtitle}</p>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <Reveal key={i} delay={i * 0.08}>
                <div className="relative h-full rounded-2xl border bg-card p-6 text-center shadow-soft">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                    {i + 1}
                  </div>
                  <div className="mx-auto mb-4 mt-2 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-heading text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Project request */}
      <section id="request" className="bg-muted/40 py-16">
        <div className="container-tight">
          <Reveal className="mb-10 text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight">{d.formTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">{d.formSubtitle}</p>
          </Reveal>
          <ProjectRequestForm />
        </div>
      </section>

      {/* FAQ */}
      <section className="container-tight py-16">
        <Reveal className="mb-10 text-center">
          <h2 className="font-heading text-3xl font-bold tracking-tight">{d.faqTitle}</h2>
        </Reveal>
        <div className="mx-auto grid max-w-3xl gap-4">
          {faqs.map((f, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <div className="rounded-2xl border bg-card p-5 shadow-soft">
                <h3 className="flex items-center gap-2 font-heading font-bold">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
                  {f.q}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
