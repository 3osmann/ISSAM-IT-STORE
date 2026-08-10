import { prisma } from "@/lib/prisma";
import { cache } from "react";

/**
 * Site settings service — every value is editable from the admin panel.
 * Reads from the `Setting` table (key/value JSON) with sensible defaults.
 */

export type ThemeSettings = {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  card: string;
  foreground: string;
  textColor: string;
  headingColor: string;
  buttonColor: string;
  buttonHover: string;
  radius: number;
  fontSans: string;
  fontHeading: string;
  fontScale: number;
  headingScale: number;
};

export type SiteSettings = {
  name: string;
  tagline: string;
  logo: string | null;
  logoDark: string | null;
  favicon: string | null;
  description: string;
};

export type ShippingMethod = { name: string; price: number; eta: string };

export type ServicesMediaItem = {
  id: string;
  type: "image" | "video";
  url: string;
  title: string;
  caption?: string;
  link?: string;
  isActive: boolean;
  sortOrder: number;
};

export type ServicesMediaSettings = {
  enabled: boolean;
  items: ServicesMediaItem[];
};

export type TechStackItem = {
  id: string;
  name: string;
  image: string;
  isActive: boolean;
  sortOrder: number;
};

export type TechStackSettings = {
  enabled: boolean;
  items: TechStackItem[];
};

const PORTFOLIO_URL = "https://portfilio-issam-v2.vercel.app";
/** Thumbnail for a project shown in the developer portfolio (Next.js image optimizer URL). */
const portfolioThumb = (file: string) => `${PORTFOLIO_URL}/_next/image?url=%2Fprojects%2Fthumbnail%2F${file}&w=828&q=75`;
/** Tech logo hosted in the developer portfolio's public folder. */
const techLogo = (file: string) => `${PORTFOLIO_URL}/logo/${file}`;

const V1_PORTFOLIO_URL = "https://portfilio-issam.vercel.app";
/** Thumbnail for a project hosted on the legacy V1 portfolio (Next.js image optimizer URL). */
const v1PortfolioThumb = (file: string) => `${V1_PORTFOLIO_URL}/_next/image?url=%2Fprojects%2F${file}&w=828&q=75`;

const DEFAULT_SETTINGS: Record<string, unknown> = {
  site: {
    name: "ISSAM IT STORE",
    tagline: "Premium Technology, Delivered",
    logo: null,
    logoDark: null,
    favicon: null,
    description: "Premium eCommerce platform for cutting-edge IT, laptops, gaming gear and smart technology.",
  },
  seo: {
    metaTitle: "ISSAM IT STORE — Premium Tech & IT Store",
    metaDescription: "Shop premium laptops, gaming PCs, smartphones, monitors and smart tech.",
    ogImage: null,
  },
  theme: {
    primary: "#2563eb",
    secondary: "#7c3aed",
    accent: "#06b6d4",
    background: "#ffffff",
    card: "#ffffff",
    foreground: "#0f172a",
    textColor: "#0f172a",
    headingColor: "#0f172a",
    buttonColor: "#2563eb",
    buttonHover: "#1d4ed8",
    radius: 14,
    fontSans: "Inter",
    fontHeading: "Sora",
    fontScale: 100,
    headingScale: 110,
  },
  header: { sticky: true, announcementEnabled: true },
  footer: {
    about: "Your premium destination for the latest tech.",
    copyright: `© ${new Date().getFullYear()} ISSAM IT STORE. All rights reserved.`,
  },
  contact: { email: "support@issamitstore.com", phone: "+212 600 000 000", whatsapp: "+212600000000", address: "12 Tech Avenue, Gueliz, Marrakech, Morocco", mapUrl: "" },
  currency: { code: "USD", symbol: "$", position: "before" },
  taxes: { enabled: true, rate: 20, label: "VAT" },
  shipping: {
    enabled: true,
    methods: [
      { name: "Standard Delivery", price: 5, eta: "3-5 days" },
      { name: "Express Delivery", price: 12, eta: "24h" },
      { name: "Free Pickup", price: 0, eta: "Same day" },
    ] as ShippingMethod[],
    freeShippingAbove: 100,
  },
  payment: { cod: true, stripe: false, methods: ["cod"] },
  social: { facebook: "", instagram: "", twitter: "", tiktok: "", youtube: "" },
  whatsapp: { enabled: false, number: "+212600000000", message: "Hello! I have a question about an order at ISSAM IT STORE." },
  localization: { locales: ["en", "fr", "ar"], defaultLocale: "en", defaultDirection: "ltr" },
  maintenance: { enabled: false, message: "We'll be right back." },
  store: { lowStockThreshold: 5, maxCompare: 4, reviewsEnabled: true, autoApproveReviews: false },
  servicesMedia: {
    enabled: true,
    items: [
      { id: "pf-procar", type: "image", url: portfolioThumb("procar.041c62c696c3941532b5.png"), title: "Pro Car", caption: "WordPress · Payload CMS · Bootstrap", link: `${PORTFOLIO_URL}/projects/pro-car`, isActive: true, sortOrder: 0 },
      { id: "pf-portfolio-v1", type: "image", url: portfolioThumb("portfilio.png"), title: "Portfolio V1", caption: "Next.js · Payload CMS · Tailwind CSS", link: `${PORTFOLIO_URL}/projects/Portfilio-Issam-V1`, isActive: true, sortOrder: 1 },
      { id: "pf-portfolio-v2", type: "image", url: portfolioThumb("screen-v2.png"), title: "Portfolio V2", caption: "Next.js · Payload CMS · Tailwind CSS", link: `${PORTFOLIO_URL}/projects/Portfilio-Issam-V2`, isActive: true, sortOrder: 2 },
      { id: "pf-carthagea", type: "image", url: portfolioThumb("test2.1c13bc2721b6e7065c9e.png"), title: "Carthagea", caption: "Laravel · Payload CMS · Bootstrap CSS", link: `${PORTFOLIO_URL}/projects/carthagea`, isActive: true, sortOrder: 3 },
      { id: "pf-mti", type: "image", url: portfolioThumb("mti-electronics.webp"), title: "MTI Electronics", caption: "Next.js · Payload CMS · Tailwind CSS", link: `${PORTFOLIO_URL}/projects/mti-electronics`, isActive: true, sortOrder: 4 },
      { id: "pf-epikcart", type: "image", url: portfolioThumb("epikcart.jpg"), title: "Epikcart", caption: "React · Redux · React i18n", link: `${PORTFOLIO_URL}/projects/epikcart`, isActive: true, sortOrder: 5 },
      { id: "pf-leadiya", type: "image", url: portfolioThumb("leadiya.1a1b052d9cf1f5ac880d.png"), title: "Leadiya", caption: "Laravel · Payload CMS · Tailwind CSS", link: `${PORTFOLIO_URL}/projects/Leadiya`, isActive: true, sortOrder: 6 },
      { id: "pf-its", type: "image", url: portfolioThumb("its.7478595d9ecc6cc19e7e.png"), title: "ITS", caption: "Laravel · Payload CMS · Tailwind CSS", link: `${PORTFOLIO_URL}/projects/ITS`, isActive: true, sortOrder: 7 },
      { id: "pf-resume-roaster", type: "image", url: portfolioThumb("resume-roaster.jpg"), title: "Resume Roaster", caption: "GPT-4 · Next.js · PostgreSQL", link: `${PORTFOLIO_URL}/projects/resume-roaster`, isActive: true, sortOrder: 8 },
      { id: "pf-brokerlink", type: "image", url: portfolioThumb("brokerlink.268d4d5f63ccb01504ca.png"), title: "Broker Link", caption: "Laravel · Payload CMS · Tailwind CSS", link: `${PORTFOLIO_URL}/projects/Broker-link`, isActive: true, sortOrder: 9 },
      { id: "pf-real-estate", type: "image", url: portfolioThumb("property-pro.jpg"), title: "Real Estate", caption: "React.js · Redux · Tailwind CSS", link: `${PORTFOLIO_URL}/projects/property-pro`, isActive: true, sortOrder: 10 },
      { id: "pf-consulting", type: "image", url: portfolioThumb("consulting-finance.jpg"), title: "Consulting Finance", caption: "HTML · CSS & SCSS · JavaScript", link: `${PORTFOLIO_URL}/projects/crenotive`, isActive: true, sortOrder: 11 },
      { id: "pf-devlinks", type: "image", url: portfolioThumb("devLinks.jpg"), title: "devLinks", caption: "Next.js · Formik · Drag & Drop", link: `${PORTFOLIO_URL}/projects/devLinks`, isActive: true, sortOrder: 12 },
      { id: "pf-solarmag", type: "image", url: portfolioThumb("solar.5209bb43a749f14ed14a.png"), title: "Solarmag", caption: "Next.js · Formik · Drag & Drop", link: `${PORTFOLIO_URL}/projects/Solarmag`, isActive: true, sortOrder: 13 },
      { id: "pf-jmm-erp", type: "image", url: v1PortfolioThumb("erp.png"), title: "JMM ERP", caption: "ReactJS · .NET · GraphQL · Ant Design · TailwindCSS", isActive: true, sortOrder: 14 },
      { id: "pf-absco", type: "image", url: v1PortfolioThumb("absco.png"), title: "ABSCO", caption: "ReactJS · Ant Design · TailwindCSS", link: "https://absco.sa/", isActive: true, sortOrder: 15 },
      { id: "pf-jmm-tech", type: "image", url: v1PortfolioThumb("jmm.png"), title: "JMM Technologies", caption: "ReactJS · .NET · REST APIs · Ant Design · TailwindCSS", link: "https://jmm.ltd/", isActive: true, sortOrder: 16 },
      { id: "pf-alsn", type: "image", url: v1PortfolioThumb("alsn.png"), title: "ALSN", caption: "ReactJS · .NET · REST APIs · Ant Design · TailwindCSS", isActive: true, sortOrder: 17 },
      { id: "pf-firmsanad", type: "image", url: v1PortfolioThumb("firmsanad.png"), title: "FirmSanad", caption: "ReactJS · .NET · REST APIs · Ant Design · TailwindCSS", isActive: true, sortOrder: 18 },
      { id: "pf-fateh", type: "image", url: v1PortfolioThumb("fateh.png"), title: "Fateh Al Mustaqbil", caption: "ReactJS · .NET · REST APIs · Ant Design · TailwindCSS", link: "https://fatehtour.com/", isActive: true, sortOrder: 19 },
      { id: "pf-tojjar", type: "image", url: v1PortfolioThumb("tojjar.png"), title: "Tojjar", caption: "Next.js · Laravel · REST APIs · Ant Design · TailwindCSS", isActive: true, sortOrder: 20 },
      { id: "pf-otawix", type: "image", url: v1PortfolioThumb("otawix.png"), title: "Otawix", caption: "Next.js · Node.js · REST APIs · MUI · TailwindCSS", isActive: true, sortOrder: 21 },
      { id: "pf-spatay", type: "image", url: v1PortfolioThumb("spatay.png"), title: "Spatay", caption: "ReactJS · Node.js · REST APIs · Ant Design · TailwindCSS", link: "https://spatay.com/", isActive: true, sortOrder: 22 },
      { id: "pf-culyte", type: "image", url: v1PortfolioThumb("culyte.png"), title: "Culyte", caption: "ReactJS · Node.js · Ant Design · TailwindCSS", link: "https://culyte.com", isActive: true, sortOrder: 23 },
      { id: "pf-kidyz", type: "image", url: v1PortfolioThumb("kids.png"), title: "Kidyz", caption: "CodeIgniter · Bootstrap · MySQL · CSS", isActive: true, sortOrder: 24 },
      { id: "pf-sarvari", type: "image", url: v1PortfolioThumb("sarvari.png"), title: "Sarvari", caption: "WordPress · Bootstrap · MySQL · CSS", link: "https://sarvari-fw.com/", isActive: true, sortOrder: 25 },
      { id: "pf-assetrise", type: "image", url: v1PortfolioThumb("asset.png"), title: "Asset Rise Properties", caption: "WordPress · Bootstrap · MySQL · CSS", link: "https://assetriseproperties.ae/", isActive: true, sortOrder: 26 },
      { id: "pf-abbm", type: "image", url: v1PortfolioThumb("abbm.png"), title: "ABBM London", caption: "WordPress · Bootstrap · MySQL · CSS", isActive: true, sortOrder: 27 },
      { id: "pf-depan", type: "image", url: v1PortfolioThumb("info.png"), title: "Depan Info", caption: "Laravel · Bootstrap · MySQL · CSS", isActive: true, sortOrder: 28 },
      { id: "pf-lasa9ni", type: "image", url: v1PortfolioThumb("lasa9ni.png"), title: "Lasa9ni", caption: "WordPress · Bootstrap · MySQL · CSS", isActive: true, sortOrder: 29 },
      { id: "pf-labasni", type: "image", url: v1PortfolioThumb("labasni.png"), title: "Labasni", caption: "WordPress · Bootstrap · MySQL · CSS", link: "https://www.labasni.com/", isActive: true, sortOrder: 30 },
    ] as ServicesMediaItem[],
  } satisfies ServicesMediaSettings,
  techStack: {
    enabled: true,
    items: [
      { id: "ts-nextjs", name: "Next.js", image: techLogo("next.png"), isActive: true, sortOrder: 0 },
      { id: "ts-react", name: "React", image: techLogo("react.png"), isActive: true, sortOrder: 1 },
      { id: "ts-flutter", name: "Flutter", image: "/tech/flutter.svg", isActive: true, sortOrder: 2 },
      { id: "ts-php", name: "PHP", image: techLogo("PHP.png"), isActive: true, sortOrder: 3 },
      { id: "ts-laravel", name: "Laravel", image: techLogo("Laravel.svg.png"), isActive: true, sortOrder: 4 },
      { id: "ts-java", name: "Java", image: "/tech/java.svg", isActive: true, sortOrder: 5 },
      { id: "ts-csharp", name: "C#", image: "/tech/csharp.svg", isActive: true, sortOrder: 6 },
      { id: "ts-neon", name: "Neon DB", image: "/tech/neon.svg", isActive: true, sortOrder: 7 },
      { id: "ts-prisma", name: "Prisma", image: techLogo("prisma.png"), isActive: true, sortOrder: 8 },
      { id: "ts-mysql", name: "MySQL", image: techLogo("mysql.svg"), isActive: true, sortOrder: 9 },
      { id: "ts-sqlserver", name: "SQL Server", image: "/tech/sqlserver.svg", isActive: true, sortOrder: 10 },
      { id: "ts-mongodb", name: "MongoDB", image: techLogo("mongodb.svg"), isActive: true, sortOrder: 11 },
      { id: "ts-sybase", name: "Sybase", image: "/tech/sybase.svg", isActive: true, sortOrder: 12 },
      { id: "ts-ionic", name: "Ionic", image: "/tech/ionic.svg", isActive: true, sortOrder: 13 },
      { id: "ts-nestjs", name: "NestJS", image: techLogo("nest.svg"), isActive: true, sortOrder: 14 },
      { id: "ts-javascript", name: "JavaScript", image: techLogo("js.png"), isActive: true, sortOrder: 15 },
      { id: "ts-typescript", name: "TypeScript", image: techLogo("ts.png"), isActive: true, sortOrder: 16 },
      { id: "ts-node", name: "Node.js", image: techLogo("node.png"), isActive: true, sortOrder: 17 },
      { id: "ts-express", name: "Express.js", image: techLogo("express.png"), isActive: true, sortOrder: 18 },
      { id: "ts-symfony", name: "Symfony", image: techLogo("symfony.png"), isActive: true, sortOrder: 19 },
      { id: "ts-codeigniter", name: "CodeIgniter", image: techLogo("codeigniter.png"), isActive: true, sortOrder: 20 },
      { id: "ts-wordpress", name: "WordPress", image: techLogo("wordpress.png"), isActive: true, sortOrder: 21 },
      { id: "ts-bootstrap", name: "Bootstrap", image: techLogo("bootstrap.svg"), isActive: true, sortOrder: 22 },
      { id: "ts-tailwind", name: "Tailwind CSS", image: techLogo("tailwind.png"), isActive: true, sortOrder: 23 },
      { id: "ts-redux", name: "Redux", image: techLogo("redux.png"), isActive: true, sortOrder: 24 },
      { id: "ts-postgresql", name: "PostgreSQL", image: techLogo("postgreSQL.png"), isActive: true, sortOrder: 25 },
      { id: "ts-docker", name: "Docker", image: techLogo("docker.svg"), isActive: true, sortOrder: 26 },
      { id: "ts-git", name: "Git", image: techLogo("git.png"), isActive: true, sortOrder: 27 },
      { id: "ts-aws", name: "AWS", image: techLogo("aws.png"), isActive: true, sortOrder: 28 },
      { id: "ts-framer", name: "Framer Motion", image: techLogo("framer-motion.png"), isActive: true, sortOrder: 29 },
      { id: "ts-gsap", name: "GSAP", image: techLogo("gsap.png"), isActive: true, sortOrder: 30 },
      { id: "ts-html5", name: "HTML5", image: "/tech/html5.svg", isActive: true, sortOrder: 31 },
      { id: "ts-css3", name: "CSS3", image: "/tech/css3.svg", isActive: true, sortOrder: 32 },
      { id: "ts-angular", name: "Angular", image: "/tech/angular.svg", isActive: true, sortOrder: 33 },
      { id: "ts-vue", name: "Vue.js", image: "/tech/vue.svg", isActive: true, sortOrder: 34 },
      { id: "ts-nuxt", name: "Nuxt.js", image: "/tech/nuxt.svg", isActive: true, sortOrder: 35 },
      { id: "ts-sass", name: "SASS", image: "/tech/sass.svg", isActive: true, sortOrder: 36 },
      { id: "ts-python", name: "Python", image: "/tech/python.svg", isActive: true, sortOrder: 37 },
      { id: "ts-go", name: "Go", image: "/tech/go.svg", isActive: true, sortOrder: 38 },
      { id: "ts-kotlin", name: "Kotlin", image: "/tech/kotlin.svg", isActive: true, sortOrder: 39 },
      { id: "ts-swift", name: "Swift", image: "/tech/swift.svg", isActive: true, sortOrder: 40 },
      { id: "ts-graphql", name: "GraphQL", image: "/tech/graphql.svg", isActive: true, sortOrder: 41 },
      { id: "ts-redis", name: "Redis", image: "/tech/redis.svg", isActive: true, sortOrder: 42 },
      { id: "ts-ruby", name: "Ruby", image: "/tech/ruby.svg", isActive: true, sortOrder: 43 },
      { id: "ts-dotnet", name: ".NET", image: "/tech/dotnet.svg", isActive: true, sortOrder: 44 },
    ] as TechStackItem[],
  } satisfies TechStackSettings,
};

async function readAll(): Promise<Record<string, unknown>> {
  const rows = await prisma.setting.findMany();
  const map: Record<string, unknown> = {};
  for (const row of rows) map[row.key] = row.value ?? null;
  return map;
}

/** Fetch all settings merged with defaults (memoized per request). */
export const getSettings = cache(async (): Promise<Record<string, unknown>> => {
  const db = await readAll();
  return { ...DEFAULT_SETTINGS, ...db };
});

/** Typed accessor with a fallback default. */
export async function getSetting<T>(key: string): Promise<T> {
  const all = await getSettings();
  return (all[key] ?? DEFAULT_SETTINGS[key]) as T;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return getSetting<SiteSettings>("site");
}

export async function getThemeSettings(): Promise<ThemeSettings> {
  return getSetting<ThemeSettings>("theme");
}

export async function getShippingMethods(): Promise<ShippingMethod[]> {
  const shipping = await getSetting<{ enabled: boolean; methods: ShippingMethod[]; freeShippingAbove: number }>("shipping");
  return shipping.methods ?? [];
}

/** Update a single setting key. */
export async function updateSetting(key: string, value: unknown): Promise<void> {
  await prisma.setting.upsert({
    where: { key },
    update: { value: value as never },
    create: { key, value: value as never },
  });
}
