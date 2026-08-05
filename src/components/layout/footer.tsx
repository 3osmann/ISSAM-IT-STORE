import Link from "next/link";
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin, Music2, Video } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { Logo } from "@/components/layout/logo";
import { NewsletterForm } from "@/components/store/newsletter-form";

const socialIcons = {
  facebook: Facebook,
  instagram: Instagram,
  twitter: Twitter,
  youtube: Youtube,
  tiktok: Music2,
} as const;

export async function Footer() {
  const [settings, footerMenu, customerMenu, mobileMenu] = await Promise.all([
    getSettings(),
    prisma.menuItem.findMany({ where: { location: "footer", isActive: true, parentId: null }, orderBy: { sortOrder: "asc" }, take: 6 }),
    prisma.menuItem.findMany({ where: { location: "footer", isActive: true, parentId: null }, orderBy: { sortOrder: "asc" }, skip: 6, take: 6 }),
    prisma.menuItem.findMany({ where: { location: "mobile", isActive: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  const site = settings.site as { name?: string; logo?: string | null; logoDark?: string | null; tagline?: string };
  const footerSettings = settings.footer as { about?: string; copyright?: string };
  const contact = settings.contact as { email?: string; phone?: string; address?: string };
  const social = settings.social as Record<string, string>;
  const payment = settings.payment as { methods?: string[] };

  return (
    <footer className="border-t bg-muted/40">
      <div className="container-tight py-14">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <Logo logo={site.logo} logoDark={site.logoDark} name={site.name || "ISSAM IT STORE"} />
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">{footerSettings.about || site.tagline}</p>
            <div className="space-y-2 text-sm text-muted-foreground">
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-primary">
                  <Mail className="h-4 w-4" /> {contact.email}
                </a>
              )}
              {contact.phone && (
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-primary">
                  <Phone className="h-4 w-4" /> {contact.phone}
                </a>
              )}
              {contact.address && (
                <span className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {contact.address}
                </span>
              )}
            </div>
            <div className="flex gap-2 pt-1">
              {Object.entries(socialIcons)
                .filter(([key]) => social?.[key])
                .map(([key, Icon]) => (
                  <a
                    key={key}
                    href={social[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-full border bg-background transition-all hover:-translate-y-1 hover:border-primary hover:text-primary"
                    aria-label={key}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-heading text-sm font-semibold uppercase tracking-wider">Store</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {footerMenu.map((m) => (
                <li key={m.id}>
                  <Link href={m.url} className="transition-colors hover:text-primary">
                    {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-heading text-sm font-semibold uppercase tracking-wider">Customer Service</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {customerMenu.map((m) => (
                <li key={m.id}>
                  <Link href={m.url} className="transition-colors hover:text-primary">
                    {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-1">
            <h3 className="mb-4 font-heading text-sm font-semibold uppercase tracking-wider">Newsletter</h3>
            <NewsletterForm />
          </div>
        </div>
      </div>

      <div className="border-t">
        <div className="container-tight flex flex-col items-center justify-between gap-3 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>{footerSettings.copyright}</p>
          <div className="flex items-center gap-2" dir="ltr">
            {(payment?.methods ?? ["cod"]).includes("stripe") && <span className="rounded-md border px-2 py-1 font-semibold">VISA</span>}
            {(payment?.methods ?? ["cod"]).includes("stripe") && <span className="rounded-md border px-2 py-1 font-semibold">MC</span>}
            {(payment?.methods ?? []).includes("cod") && <span className="rounded-md border px-2 py-1 font-semibold">COD</span>}
          </div>
        </div>
      </div>
    </footer>
  );
}
