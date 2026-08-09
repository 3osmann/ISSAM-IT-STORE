import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getHomeProducts } from "@/services/product-service";
import { HeroSection } from "@/components/home/hero-section";
import { CategoriesSection } from "@/components/home/categories-section";
import { BannersSection } from "@/components/home/banners-section";
import { FlashDealsSection } from "@/components/home/flash-deals-section";
import { ProductsSection } from "@/components/home/products-section";
import { BrandsSection } from "@/components/home/brands-section";
import { ServicesSection } from "@/components/home/services-section";
import { DevelopmentSection } from "@/components/home/development-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { BlogSection } from "@/components/home/blog-section";
import { InstagramSection } from "@/components/home/instagram-section";
import { NewsletterSection } from "@/components/home/newsletter-section";

type Section = {
  id: string;
  type: string;
  title: string | null;
  subtitle: string | null;
  data: unknown;
  isActive: boolean;
};

export const metadata: Metadata = {
  title: "Premium Tech & IT Store — Laptops, Gaming, Smartphones",
  description:
    "Shop premium laptops, gaming PCs, smartphones, monitors and smart tech. Official warranty, fast delivery and cash on delivery.",
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ locale?: string }> }) {
  const params = await searchParams;
  const locale = params.locale || "en";

  const [sections, homeProducts, categories, brands, testimonials, posts] = await Promise.all([
    prisma.homepageSection.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    getHomeProducts(),
    prisma.category.findMany({ where: { isActive: true, isFeatured: true }, orderBy: { sortOrder: "asc" }, take: 12 }),
    prisma.brand.findMany({ where: { isActive: true, isFeatured: true }, orderBy: { sortOrder: "asc" }, take: 12 }),
    prisma.testimonial.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 8 }),
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3, include: { category: { select: { name: true } } } }),
  ]);

  const sectionMap: Record<string, (s: Section) => React.ReactNode> = {
    hero: (s) => <HeroSection data={s.data as { title?: string; subtitle?: string; image?: string; cta?: { label?: string; url?: string }; secondaryCta?: { label?: string; url?: string } }} locale={locale} key={s.id} />,
    categories: (s) => <CategoriesSection categories={categories} title={s.title || undefined} subtitle={s.subtitle || undefined} key={s.id} />,
    banners: (s) => <BannersSection banners={(s.data as { banners?: unknown[] })?.banners as never} key={s.id} />,
    flash_deals: (s) => <FlashDealsSection products={homeProducts.flashDeals} title={s.title || undefined} subtitle={s.subtitle || undefined} key={s.id} />,
    featured: (s) => <ProductsSection products={homeProducts.featured} title={s.title || undefined} subtitle={s.subtitle || undefined} link="/products?deal=featured" key={s.id} />,
    best_sellers: (s) => <ProductsSection products={homeProducts.bestSellers} title={s.title || undefined} subtitle={s.subtitle || undefined} link="/products?deal=best" bg key={s.id} />,
    new_arrivals: (s) => <ProductsSection products={homeProducts.newArrivals} title={s.title || undefined} subtitle={s.subtitle || undefined} link="/products?deal=new" key={s.id} />,
    brands: (s) => <BrandsSection brands={brands} title={s.title || undefined} subtitle={s.subtitle || undefined} key={s.id} />,
    services: (s) => <ServicesSection services={(s.data as { services?: unknown[] })?.services as never} key={s.id} />,
    development: (s) => <DevelopmentSection key={s.id} />,
    testimonials: (s) => <TestimonialsSection testimonials={testimonials} title={s.title || undefined} subtitle={s.subtitle || undefined} key={s.id} />,
    blog: (s) => <BlogSection posts={posts} title={s.title || undefined} subtitle={s.subtitle || undefined} key={s.id} />,
    instagram: (s) => <InstagramSection title={s.title || undefined} subtitle={s.subtitle || undefined} key={s.id} />,
    newsletter: (s) => <NewsletterSection title={s.title || undefined} subtitle={s.subtitle || undefined} key={s.id} />,
  };

  const defaultOrder = ["hero", "categories", "banners", "flash_deals", "featured", "best_sellers", "new_arrivals", "brands", "development", "services", "testimonials", "blog", "instagram", "newsletter"];

  const renderable = sections.length > 0 ? sections : defaultOrder.map((type) => ({ id: type, type, title: null, subtitle: null, data: {}, isActive: true }));

  return (
    <>
      {renderable.map((section) => {
        const render = sectionMap[section.type];
        return render ? render(section) : null;
      })}
    </>
  );
}
