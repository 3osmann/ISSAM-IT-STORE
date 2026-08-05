import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { buildMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export async function generateMetadata() {
  return buildMetadata({
    title: "About Us",
    description: "Learn more about ISSAM IT STORE — your premium destination for technology.",
    path: "/about",
  });
}

export default async function AboutPage() {
  const settings = await getSettings();
  const contact = settings.contact as { email?: string; phone?: string; address?: string } | undefined;

  const page = await prisma.page.findUnique({ where: { slug: "about" } });
  if (!page || !page.isActive) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="mb-6 font-heading text-4xl font-bold">{page.title}</h1>
      <div className="prose prose-slate max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: page.contentHtml || `<p>${page.content || ""}</p>` }} />
      {contact && (
        <div className="mt-10 rounded-2xl border bg-card p-6">
          <h2 className="mb-3 font-heading text-lg font-bold">Get in touch</h2>
          <p className="text-sm text-muted-foreground">📧 {contact.email}</p>
          <p className="text-sm text-muted-foreground">📞 {contact.phone}</p>
          <p className="text-sm text-muted-foreground">📍 {contact.address}</p>
        </div>
      )}
    </div>
  );
}
