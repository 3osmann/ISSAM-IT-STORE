import { prisma } from "@/lib/prisma";
import { TestimonialsManager } from "@/components/admin/content/testimonials-manager";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const testimonials = await prisma.testimonial.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return (
    <TestimonialsManager
      testimonials={testimonials.map((t) => ({
        id: t.id,
        name: t.name,
        role: t.role,
        content: t.content,
        rating: t.rating,
        image: t.image,
        isActive: t.isActive,
        sortOrder: t.sortOrder,
      }))}
    />
  );
}
